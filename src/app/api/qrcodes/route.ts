import { Prisma, type DestinationType } from "@prisma/client";
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import type { NextRequest } from "next/server";
import { ZodError, z } from "zod";
import { ApiError, apiErrorResponse, readJsonBody } from "@/lib/api/errors";
import { requireTenantContext } from "@/lib/auth/tenant-context";
import { assertDynamicQrQuota, incrementDynamicQrUsage } from "@/lib/billing/entitlements";
import { ensurePostgresConfigured, prisma } from "@/lib/prisma";
import { withTransientDatabaseRetry } from "@/lib/database/transient-retry";
import { readBrandIdentity } from "@/lib/qr/brand";
import { parseDestinationPayload, destinationTypeSchema } from "@/lib/qr/payload-schemas";
import { generateQrImageDataUrl } from "@/lib/qr/qr-image";
import { createShortCode, getPublicQrUrl } from "@/lib/qr/short-code";
import { validateOptionalPublicSlug } from "@/lib/qr/public-slug";
import { findPublicSlugConflict } from "@/lib/qr/slug-reservations";

const createQrCodeSchema = z
  .object({
    title: z.string().trim().min(1).max(160),
    description: z.string().trim().max(5000).optional().nullable(),
    destinationType: destinationTypeSchema,
    payload: z.unknown(),
    slug: z.string().trim().max(120).optional().nullable(),
    campaignId: z.string().cuid().optional().nullable(),
    expiresAt: z.string().datetime().optional().nullable(),
  })
  .strict();

const listQuerySchema = z
  .object({
    limit: z.coerce.number().int().min(1).max(100).default(25),
    offset: z.coerce.number().int().min(0).max(1_000_000).default(0),
    campaignId: z.string().cuid().optional(),
    search: z.string().trim().max(160).optional(),
  })
  .strict();

function isUniqueConstraintError(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === "P2002";
}

function getSafeInvalidPaths(error: ZodError): string[] {
  const paths = error.issues.map((issue) => {
    const segments = issue.path.slice(0, 8).map((segment) => {
      if (typeof segment === "number" && Number.isInteger(segment) && segment >= 0) return `[${segment}]`;
      if (typeof segment === "string" && /^[a-zA-Z0-9_-]{1,64}$/.test(segment)) return segment;
      return "field";
    });
    const path = segments.reduce((result, segment) => {
      if (segment.startsWith("[")) return `${result}${segment}`;
      return result ? `${result}.${segment}` : segment;
    }, "");
    return (path || "$").slice(0, 180);
  });
  return [...new Set(paths)].slice(0, 24);
}

export const runtime = "nodejs";

export async function GET(request: NextRequest): Promise<Response> {
  const requestId = randomUUID();
  let stage = "tenant_context";
  try {
    return await withTransientDatabaseRetry(async () => {
      stage = "tenant_context";
      const tenant = await requireTenantContext(request);
      stage = "database_configuration";
      ensurePostgresConfigured();
      stage = "query_validation";
      const query = listQuerySchema.parse(Object.fromEntries(new URL(request.url).searchParams));

      const baseWhere: Prisma.QRCodeWhereInput = {
        organizationId: tenant.organizationId,
        deletedAt: null,
        ...(query.campaignId ? { campaignId: query.campaignId } : {}),
      };
      const listWhere: Prisma.QRCodeWhereInput = {
        ...baseWhere,
        ...(query.search
          ? {
              OR: [
                { title: { contains: query.search, mode: "insensitive" } },
                { shortCode: { contains: query.search, mode: "insensitive" } },
                { slug: { contains: query.search, mode: "insensitive" } },
              ],
            }
          : {}),
      };
      const scanWhere: Prisma.ScanAnalyticsWhereInput = {
        organizationId: tenant.organizationId,
        qrCode: { is: { deletedAt: null } },
        ...(query.campaignId ? { campaignId: query.campaignId } : {}),
      };
      const now = new Date();

      stage = "list_summary_batch";
      const [qrCodes, totalCount, totalQrCodes, activeQrCodes, totalScans, scanGroups] = await prisma.$transaction([
        prisma.qRCode.findMany({
          where: listWhere,
          orderBy: [{ createdAt: "desc" }, { id: "desc" }],
          skip: query.offset,
          take: query.limit,
          include: {
            campaign: { select: { id: true, name: true, status: true } },
            _count: { select: { scanEvents: true } },
          },
        }),
        prisma.qRCode.count({ where: listWhere }),
        prisma.qRCode.count({ where: baseWhere }),
        prisma.qRCode.count({
          where: {
            ...baseWhere,
            isActive: true,
            OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
          },
        }),
        prisma.scanAnalytics.count({ where: scanWhere }),
        prisma.scanAnalytics.groupBy({
          by: ["qrCodeId"],
          where: scanWhere,
          _count: { qrCodeId: true },
          orderBy: { _count: { qrCodeId: "desc" } },
          take: 8,
        }),
      ]);

      stage = "top_scan_details";
      const scanCodeIds = scanGroups.map((group) => group.qrCodeId);
      const scanCodeDetails = scanCodeIds.length
        ? await prisma.qRCode.findMany({
            where: { id: { in: scanCodeIds }, organizationId: tenant.organizationId, deletedAt: null },
            select: { id: true, title: true, shortCode: true, destinationType: true },
          })
        : [];
      const scanCodeById = new Map(scanCodeDetails.map((record) => [record.id, record]));
      const topScans = scanGroups.flatMap((group) => {
        const record = scanCodeById.get(group.qrCodeId);
        const scanCount = typeof group._count === "object" ? group._count.qrCodeId ?? 0 : 0;
        return record ? [{ ...record, scanCount }] : [];
      });
      const nextOffset = query.offset + qrCodes.length < totalCount ? query.offset + qrCodes.length : null;

      return Response.json(
        {
          data: qrCodes,
          pagination: { limit: query.limit, offset: query.offset, totalCount, nextOffset },
          summary: { totalQrCodes, activeQrCodes, totalScans },
          topScans,
        },
        { headers: { "Cache-Control": "private, no-store" } },
      );
    });
  } catch (error) {
    return apiErrorResponse(error, { requestId, stage });
  }
}

export async function POST(request: NextRequest): Promise<Response> {
  const requestId = randomUUID();
  let stage = "tenant_context";
  try {
    const tenant = await requireTenantContext(request);
    stage = "database_configuration";
    ensurePostgresConfigured();
    stage = "payload_validation";
    const input = createQrCodeSchema.parse(await readJsonBody(request));
    const payload = parseDestinationPayload(input.destinationType, input.payload);
    stage = "slug_validation";
    const slugValidation = validateOptionalPublicSlug(input.slug === undefined ? input.title : input.slug);
    if (slugValidation.invalid) {
      throw new ApiError(400, "slug_invalid", "Enter a valid handle using letters, numbers, and hyphens.");
    }
    if (slugValidation.reserved) {
      throw new ApiError(400, "slug_reserved", "That handle is reserved for a system route. Choose another handle.");
    }
    const slug = slugValidation.slug ?? (input.slug === undefined ? "business" : null);
    stage = "quota_check";
    await assertDynamicQrQuota(tenant.organizationId);

    if (input.campaignId) {
      stage = "campaign_check";
      const campaign = await prisma.campaign.findFirst({
        where: {
          id: input.campaignId,
          organizationId: tenant.organizationId,
          deletedAt: null,
        },
        select: { id: true },
      });
      if (!campaign) {
        throw new ApiError(404, "campaign_not_found", "The selected campaign is unavailable.");
      }
    }

    const expiresAt = input.expiresAt ? new Date(input.expiresAt) : null;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const shortCode = createShortCode();
      const redirectUrl = getPublicQrUrl(shortCode, slug);
      const rawPayload = payload as Record<string, unknown>;
      const profileBranding = rawPayload.branding && typeof rawPayload.branding === "object" ? rawPayload.branding as Record<string, unknown> : {};
      const profileStyle = input.destinationType === "SECTOR_PROFILE";
      const quickLinkStyle = input.destinationType === "URL" && rawPayload.quickLink === true;
      const vCardStyle = input.destinationType === "VCARD";
      const restaurantStyle = input.destinationType === "MENU" && typeof rawPayload.restaurantExperience === "object" && rawPayload.restaurantExperience !== null;
      const cafeStyle = input.destinationType === "MENU" && Object.keys(rawPayload).some((key) => key.endsWith("Experience") && typeof rawPayload[key] === "object" && rawPayload[key] !== null);
      const usesCustomQrStyle = profileStyle || quickLinkStyle || vCardStyle || restaurantStyle || cafeStyle;
      const profileLogoUrl = usesCustomQrStyle && typeof profileBranding.logoUrl === "string" ? profileBranding.logoUrl : undefined;
      const profileLogoPlacement = usesCustomQrStyle && ["none", "center", "above"].includes(String(rawPayload.qrLogoPlacement)) ? rawPayload.qrLogoPlacement as "none" | "center" | "above" : "none";
      const profileQrDots = usesCustomQrStyle && typeof rawPayload.qrDots === "string" ? rawPayload.qrDots : undefined;
      const profileQrFrame = usesCustomQrStyle && typeof rawPayload.qrFrame === "string" ? rawPayload.qrFrame : undefined;
      const profileQrEyeColor = usesCustomQrStyle && typeof rawPayload.qrEyeColor === "string" ? rawPayload.qrEyeColor : undefined;
      const qrForeground = (vCardStyle || restaurantStyle || cafeStyle) && typeof profileBranding.qrForeground === "string" ? profileBranding.qrForeground : readBrandIdentity(payload)?.qrForeground;
      stage = "qr_image_generation";
      const qrImageDataUrl = await generateQrImageDataUrl(shortCode, qrForeground, typeof rawPayload.qrPageBackground === "string" ? rawPayload.qrPageBackground : undefined, profileLogoUrl, profileLogoPlacement, profileQrDots, profileQrFrame, profileQrEyeColor, vCardStyle, slug);

      try {
        stage = "slug_validation";
        const qrCode = await prisma.$transaction(async (tx) => {
          if (slug) {
            if (await findPublicSlugConflict(tx, slug)) {
              throw new ApiError(409, "slug_unavailable", "That handle is already in use. Try a suggested alternative.");
            }
          }
          stage = "create_record";
          return tx.qRCode.create({
            data: {
              organizationId: tenant.organizationId,
              campaignId: input.campaignId ?? null,
              shortCode,
              slug,
              title: input.title,
              description: input.description ?? null,
              destinationType: input.destinationType as DestinationType,
              payload: payload as Prisma.InputJsonValue,
              expiresAt,
            },
            include: { campaign: { select: { id: true, name: true, status: true } } },
          });
        }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
        stage = "usage_increment";
        await incrementDynamicQrUsage(tenant.organizationId);
        revalidatePath("/dashboard");
        revalidatePath("/dashboard/qrcodes");
        revalidatePath("/dashboard/analytics");
        revalidatePath(`/r/${shortCode}`);
        if (slug) revalidatePath(`/${slug}`);

        return Response.json(
          { data: qrCode, redirectUrl, qrImageDataUrl },
          { status: 201, headers: { "Cache-Control": "private, no-store", "X-Request-Id": requestId } },
        );
      } catch (error) {
        const serializationConflict = typeof error === "object" && error !== null && "code" in error && error.code === "P2034";
        if (isUniqueConstraintError(error) && slug) {
          stage = "slug_validation";
          if (await findPublicSlugConflict(prisma, slug)) {
            throw new ApiError(409, "slug_unavailable", "That handle is already in use. Try a suggested alternative.");
          }
          stage = "create_record";
        }
        if ((!isUniqueConstraintError(error) && !serializationConflict) || attempt === 2) throw error;
      }
    }

    throw new ApiError(500, "short_code_generation_failed", "Could not allocate a unique QR code.");
  } catch (error) {
    if (stage === "payload_validation" && error instanceof ZodError) {
      const invalidPaths = getSafeInvalidPaths(error);
      return Response.json(
        {
          error: {
            code: "validation_error",
            message: "The request did not match the expected input.",
            invalidPaths,
            requestId,
            stage,
          },
          code: "validation_error",
          stage,
          requestId,
          invalidPaths,
        },
        { status: 400, headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "X-Request-Id": requestId } },
      );
    }
    return apiErrorResponse(error, { requestId, stage });
  }
}
