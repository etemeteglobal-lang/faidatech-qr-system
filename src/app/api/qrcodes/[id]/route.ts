import { Prisma, type DestinationType } from "@prisma/client";
import { randomUUID } from "node:crypto";
import type { NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { ApiError, apiErrorResponse, readJsonBody } from "@/lib/api/errors";
import { requireTenantContext } from "@/lib/auth/tenant-context";
import { withTransientDatabaseRetry } from "@/lib/database/transient-retry";
import { ensurePostgresConfigured, prisma } from "@/lib/prisma";
import { readBrandIdentity } from "@/lib/qr/brand";
import { destinationTypeSchema, parseDestinationPayload } from "@/lib/qr/payload-schemas";
import { generateQrImageDataUrl } from "@/lib/qr/qr-image";
import { getBillingSnapshot } from "@/lib/billing/entitlements";
import { cleanupUnreferencedTenantAssets, collectTenantAssetUrls, reconcileTenantStorageUsage } from "@/lib/storage/tenant-assets";
import { validateOptionalPublicSlug } from "@/lib/qr/public-slug";
import { findPublicSlugConflict } from "@/lib/qr/slug-reservations";

const idSchema = z.string().cuid();

const patchQrCodeSchema = z
  .object({
    title: z.string().trim().min(1).max(160).optional(),
    description: z.string().trim().max(5000).optional().nullable(),
    destinationType: destinationTypeSchema.optional(),
    payload: z.unknown().optional(),
    slug: z.string().trim().max(120).nullable().optional(),
    campaignId: z.string().cuid().optional().nullable(),
    isActive: z.boolean().optional(),
    expiresAt: z.string().datetime().optional().nullable(),
  })
  .strict();

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{ id: string }>;
};

async function validatedId(context: RouteContext): Promise<string> {
  return idSchema.parse((await context.params).id);
}

export async function GET(request: NextRequest, context: RouteContext): Promise<Response> {
  const requestId = randomUUID();
  let stage = "auth_session";
  try {
    const tenant = await withTransientDatabaseRetry(() => requireTenantContext(request));
    stage = "database_configuration";
    ensurePostgresConfigured();
    stage = "request_validation";
    const id = await validatedId(context);
    stage = "prisma_read";
    const qrCode = await withTransientDatabaseRetry(() => prisma.qRCode.findFirst({
        where: { id, organizationId: tenant.organizationId, deletedAt: null },
        include: { campaign: { select: { id: true, name: true, status: true } } },
      }));

    if (!qrCode) throw new ApiError(404, "qr_not_found", "QR code not found.");
    return Response.json(
      { data: qrCode },
      { headers: { "Cache-Control": "private, no-store", "X-Request-Id": requestId } },
    );
  } catch (error) {
    return apiErrorResponse(error, { requestId, stage });
  }
}

export async function PATCH(request: NextRequest, context: RouteContext): Promise<Response> {
  const requestId = randomUUID();
  let stage = "auth_session";
  try {
    const tenant = await withTransientDatabaseRetry(() => requireTenantContext(request));
    stage = "database_configuration";
    ensurePostgresConfigured();
    stage = "request_validation";
    const id = await validatedId(context);
    const input = patchQrCodeSchema.parse(await readJsonBody(request));
    if (Object.keys(input).length === 0) {
      throw new ApiError(400, "empty_update", "Provide at least one field to update.");
    }

    const hasType = Object.prototype.hasOwnProperty.call(input, "destinationType");
    const hasPayload = Object.prototype.hasOwnProperty.call(input, "payload");
    const hasSlug = Object.prototype.hasOwnProperty.call(input, "slug");
    if (hasType && !hasPayload) {
      throw new ApiError(400, "payload_required", "Provide a matching payload when changing destinationType.");
    }

    stage = "slug_validation";
    const slugValidation = hasSlug ? validateOptionalPublicSlug(input.slug) : null;
    if (slugValidation?.invalid) {
      throw new ApiError(400, "slug_invalid", "Enter a valid handle using letters, numbers, and hyphens.");
    }
    const nextSlug = hasSlug ? slugValidation?.slug ?? null : undefined;
    if (slugValidation?.reserved) {
      throw new ApiError(400, "slug_reserved", "That handle is reserved for a system route. Choose another handle.");
    }

    // Capture this before writes so a retry after an uncertain transaction response can
    // still clean up assets that were replaced by the first attempt.
    let previousPayload: unknown;
    let capturedPreviousPayload = false;
    stage = "prisma_read";
    let updated;
    try {
      updated = await withTransientDatabaseRetry(() => prisma.$transaction(async (tx) => {
      stage = "prisma_read";
      const existing = await tx.qRCode.findFirst({
        where: { id, organizationId: tenant.organizationId, deletedAt: null },
        select: { id: true, slug: true, destinationType: true, payload: true },
      });
      if (!existing) throw new ApiError(404, "qr_not_found", "QR code not found.");
      if (!capturedPreviousPayload) {
        previousPayload = existing.payload;
        capturedPreviousPayload = true;
      }

      const destinationType = input.destinationType ?? existing.destinationType;
      const parsedPayload = hasPayload ? parseDestinationPayload(destinationType, input.payload) : undefined;
      if (input.campaignId) {
        stage = "prisma_read";
        const campaign = await tx.campaign.findFirst({
          where: { id: input.campaignId, organizationId: tenant.organizationId, deletedAt: null },
          select: { id: true },
        });
        if (!campaign) throw new ApiError(404, "campaign_not_found", "The selected campaign is unavailable.");
      }

      const slugChanged = hasSlug && existing.slug !== nextSlug;
      if (slugChanged && nextSlug) {
        stage = "slug_validation";
        // These ORM unique lookups use the `slug` columns and unique indexes from
        // the custom-slug migration; unchanged normalized slugs skip them entirely.
        if (await findPublicSlugConflict(tx, nextSlug, id)) {
          throw new ApiError(409, "slug_unavailable", "That handle is already in use. Try a suggested alternative.");
        }
      }
      if (slugChanged && existing.slug) {
        // skipDuplicates makes the history write safe if a retry races an uncertain commit.
        stage = "slug_history_write";
        await tx.qRCodeSlugHistory.createMany({
          data: [{ slug: existing.slug, qrCodeId: id }],
          skipDuplicates: true,
        });
      }
      if (slugChanged && nextSlug) {
        stage = "slug_history_write";
        await tx.qRCodeSlugHistory.deleteMany({ where: { slug: nextSlug, qrCodeId: id } });
      }

      stage = "update";
      const write = await tx.qRCode.updateMany({
        where: { id, organizationId: tenant.organizationId, deletedAt: null },
        data: {
          ...(input.title !== undefined ? { title: input.title } : {}),
          ...(input.description !== undefined ? { description: input.description } : {}),
          ...(input.destinationType !== undefined ? { destinationType: input.destinationType as DestinationType } : {}),
          ...(parsedPayload !== undefined ? { payload: parsedPayload as Prisma.InputJsonValue } : {}),
          ...(input.campaignId !== undefined ? { campaignId: input.campaignId } : {}),
          ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
          ...(input.expiresAt !== undefined ? { expiresAt: input.expiresAt ? new Date(input.expiresAt) : null } : {}),
          ...(slugChanged ? { slug: nextSlug } : {}),
        },
      });
      if (write.count === 0) throw new ApiError(404, "qr_not_found", "QR code not found.");

      stage = "prisma_read";
      const record = await tx.qRCode.findFirst({
        where: { id, organizationId: tenant.organizationId, deletedAt: null },
        include: { campaign: { select: { id: true, name: true, status: true } } },
      });
      if (!record) throw new ApiError(404, "qr_not_found", "QR code not found.");
      return record;
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }));
    } catch (error) {
      if (hasSlug && nextSlug && typeof error === "object" && error !== null && "code" in error && error.code === "P2002") {
        stage = "slug_validation";
        throw new ApiError(409, "slug_unavailable", "That handle is already in use. Try a suggested alternative.");
      }
      throw error;
    }

    if (hasPayload) {
      const previousAssets = collectTenantAssetUrls([previousPayload], tenant.organizationId);
      const nextAssets = collectTenantAssetUrls([updated.payload], tenant.organizationId);
      const replacedAssets = [...previousAssets].filter((url) => !nextAssets.has(url));
      if (replacedAssets.length) {
        try {
          await cleanupUnreferencedTenantAssets(tenant.organizationId, replacedAssets);
          const snapshot = await getBillingSnapshot(tenant.organizationId);
          if (snapshot?.quota) await reconcileTenantStorageUsage(tenant.organizationId, snapshot.plan.id);
        } catch (cleanupError) {
          console.error("Replaced QR asset cleanup or storage synchronization failed:", cleanupError);
        }
      }
    }

    revalidatePath("/dashboard");
    revalidatePath("/dashboard/qrcodes");
    revalidatePath("/dashboard/analytics");
    revalidatePath(`/r/${updated.shortCode}`);
    if (updated.slug) revalidatePath(`/${updated.slug}`);
    const rawPayload = updated.payload && typeof updated.payload === "object" && !Array.isArray(updated.payload) ? updated.payload as Record<string, unknown> : {};
    const profileBranding = rawPayload.branding && typeof rawPayload.branding === "object" ? rawPayload.branding as Record<string, unknown> : {};
    const profileStyle = updated.destinationType === "SECTOR_PROFILE";
    const quickLinkStyle = updated.destinationType === "URL" && rawPayload.quickLink === true;
    const vCardStyle = updated.destinationType === "VCARD";
    const restaurantStyle = updated.destinationType === "MENU" && typeof rawPayload.restaurantExperience === "object" && rawPayload.restaurantExperience !== null;
    const cafeStyle = updated.destinationType === "MENU" && Object.keys(rawPayload).some((key) => key.endsWith("Experience") && typeof rawPayload[key] === "object" && rawPayload[key] !== null);
    const usesCustomQrStyle = profileStyle || quickLinkStyle || vCardStyle || restaurantStyle || cafeStyle;
    const profileLogoUrl = usesCustomQrStyle && typeof profileBranding.logoUrl === "string" ? profileBranding.logoUrl : undefined;
    const profileLogoPlacement = usesCustomQrStyle && ["none", "center", "above"].includes(String(rawPayload.qrLogoPlacement)) ? rawPayload.qrLogoPlacement as "none" | "center" | "above" : "none";
    const profileQrDots = usesCustomQrStyle && typeof rawPayload.qrDots === "string" ? rawPayload.qrDots : undefined;
    const profileQrFrame = usesCustomQrStyle && typeof rawPayload.qrFrame === "string" ? rawPayload.qrFrame : undefined;
    const profileQrEyeColor = usesCustomQrStyle && typeof rawPayload.qrEyeColor === "string" ? rawPayload.qrEyeColor : undefined;
    const qrForeground = (vCardStyle || restaurantStyle || cafeStyle) && typeof profileBranding.qrForeground === "string" ? profileBranding.qrForeground : readBrandIdentity(updated.payload)?.qrForeground;
    stage = "qr_image_generation";
    const qrImageDataUrl = await generateQrImageDataUrl(
      updated.shortCode,
      qrForeground,
      typeof rawPayload.qrPageBackground === "string" ? rawPayload.qrPageBackground : undefined,
      profileLogoUrl,
      profileLogoPlacement,
      profileQrDots,
      profileQrFrame,
      profileQrEyeColor,
      vCardStyle,
      updated.slug,
    );

    return Response.json(
      { data: updated, qrImageDataUrl },
      { headers: { "Cache-Control": "private, no-store", "X-Request-Id": requestId } },
    );
  } catch (error) {
    return apiErrorResponse(error, { requestId, stage });
  }
}

export async function DELETE(request: NextRequest, context: RouteContext): Promise<Response> {
  try {
    const tenant = await requireTenantContext(request);
    ensurePostgresConfigured();
    const id = await validatedId(context);
    const existing = await prisma.qRCode.findFirst({
      where: { id, organizationId: tenant.organizationId, deletedAt: null },
      select: { payload: true },
    });
    if (!existing) throw new ApiError(404, "qr_not_found", "QR code not found.");
    const result = await prisma.qRCode.updateMany({
      where: { id, organizationId: tenant.organizationId, deletedAt: null },
      data: { isActive: false, deletedAt: new Date() },
    });

    if (result.count === 0) throw new ApiError(404, "qr_not_found", "QR code not found.");
    try {
      await cleanupUnreferencedTenantAssets(tenant.organizationId, collectTenantAssetUrls([existing.payload], tenant.organizationId));
      const snapshot = await getBillingSnapshot(tenant.organizationId);
      if (snapshot?.quota) await reconcileTenantStorageUsage(tenant.organizationId, snapshot.plan.id);
    } catch (cleanupError) {
      console.error("Deleted QR asset cleanup or storage synchronization failed:", cleanupError);
    }
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/qrcodes");
    revalidatePath("/dashboard/analytics");

    return new Response(null, { status: 204 });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
