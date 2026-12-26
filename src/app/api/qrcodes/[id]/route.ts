import { Prisma, type DestinationType } from "@prisma/client";
import type { NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { ApiError, apiErrorResponse, readJsonBody } from "@/lib/api/errors";
import { requireTenantContext } from "@/lib/auth/tenant-context";
import { ensurePostgresConfigured, prisma } from "@/lib/prisma";
import { readBrandIdentity } from "@/lib/qr/brand";
import { destinationTypeSchema, parseDestinationPayload } from "@/lib/qr/payload-schemas";
import { generateQrImageDataUrl } from "@/lib/qr/qr-image";
import { getBillingSnapshot } from "@/lib/billing/entitlements";
import { cleanupUnreferencedTenantAssets, collectTenantAssetUrls, reconcileTenantStorageUsage } from "@/lib/storage/tenant-assets";

const idSchema = z.string().cuid();

const patchQrCodeSchema = z
  .object({
    title: z.string().trim().min(1).max(160).optional(),
    description: z.string().trim().max(5000).optional().nullable(),
    destinationType: destinationTypeSchema.optional(),
    payload: z.unknown().optional(),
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
  try {
    const tenant = await requireTenantContext(request);
    ensurePostgresConfigured();
    const id = await validatedId(context);
    const qrCode = await prisma.qRCode.findFirst({
      where: { id, organizationId: tenant.organizationId, deletedAt: null },
      include: { campaign: { select: { id: true, name: true, status: true } } },
    });

    if (!qrCode) {
      throw new ApiError(404, "qr_not_found", "QR code not found.");
    }

    return Response.json(
      { data: qrCode },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    return apiErrorResponse(error);
  }
}

export async function PATCH(request: NextRequest, context: RouteContext): Promise<Response> {
  try {
    const tenant = await requireTenantContext(request);
    ensurePostgresConfigured();
    const id = await validatedId(context);
    const input = patchQrCodeSchema.parse(await readJsonBody(request));
    if (Object.keys(input).length === 0) {
      throw new ApiError(400, "empty_update", "Provide at least one field to update.");
    }

    const existing = await prisma.qRCode.findFirst({
      where: { id, organizationId: tenant.organizationId, deletedAt: null },
      select: { id: true, destinationType: true, payload: true },
    });
    if (!existing) {
      throw new ApiError(404, "qr_not_found", "QR code not found.");
    }

    const hasType = Object.prototype.hasOwnProperty.call(input, "destinationType");
    const hasPayload = Object.prototype.hasOwnProperty.call(input, "payload");
    if (hasType && !hasPayload) {
      throw new ApiError(400, "payload_required", "Provide a matching payload when changing destinationType.");
    }

    const destinationType = input.destinationType ?? existing.destinationType;
    const parsedPayload = hasPayload
      ? parseDestinationPayload(destinationType, input.payload)
      : undefined;

    if (input.campaignId) {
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

    await prisma.qRCode.updateMany({
      where: { id, organizationId: tenant.organizationId, deletedAt: null },
      data: {
        ...(input.title !== undefined ? { title: input.title } : {}),
        ...(input.description !== undefined ? { description: input.description } : {}),
        ...(input.destinationType !== undefined
          ? { destinationType: input.destinationType as DestinationType }
          : {}),
        ...(parsedPayload !== undefined ? { payload: parsedPayload as Prisma.InputJsonValue } : {}),
        ...(input.campaignId !== undefined ? { campaignId: input.campaignId } : {}),
        ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
        ...(input.expiresAt !== undefined
          ? { expiresAt: input.expiresAt ? new Date(input.expiresAt) : null }
          : {}),
      },
    });

    const updated = await prisma.qRCode.findFirst({
      where: { id, organizationId: tenant.organizationId, deletedAt: null },
      include: { campaign: { select: { id: true, name: true, status: true } } },
    });
    if (!updated) {
      throw new ApiError(404, "qr_not_found", "QR code not found.");
    }
    if (hasPayload) {
      const previousAssets = collectTenantAssetUrls([existing.payload], tenant.organizationId);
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
    const rawPayload = updated.payload && typeof updated.payload === "object" && !Array.isArray(updated.payload) ? updated.payload as Record<string, unknown> : {};
    const profileBranding = rawPayload.branding && typeof rawPayload.branding === "object" ? rawPayload.branding as Record<string, unknown> : {};
    const profileStyle = updated.destinationType === "SECTOR_PROFILE";
    const quickLinkStyle = updated.destinationType === "URL" && rawPayload.quickLink === true;
    const vCardStyle = updated.destinationType === "VCARD";
    const restaurantStyle = updated.destinationType === "MENU" && typeof rawPayload.restaurantExperience === "object" && rawPayload.restaurantExperience !== null;
    const cafeStyle = updated.destinationType === "MENU" && ["cafeExperience", "bakeryExperience", "fastFoodExperience", "juiceExperience", "loungeExperience", "cateringExperience"].some((key) => typeof rawPayload[key] === "object" && rawPayload[key] !== null);
    const usesCustomQrStyle = profileStyle || quickLinkStyle || vCardStyle || restaurantStyle || cafeStyle;
    const profileLogoUrl = usesCustomQrStyle && typeof profileBranding.logoUrl === "string" ? profileBranding.logoUrl : undefined;
    const profileLogoPlacement = usesCustomQrStyle && ["none", "center", "above"].includes(String(rawPayload.qrLogoPlacement)) ? rawPayload.qrLogoPlacement as "none" | "center" | "above" : "none";
    const profileQrDots = usesCustomQrStyle && typeof rawPayload.qrDots === "string" ? rawPayload.qrDots : undefined;
    const profileQrFrame = usesCustomQrStyle && typeof rawPayload.qrFrame === "string" ? rawPayload.qrFrame : undefined;
    const profileQrEyeColor = usesCustomQrStyle && typeof rawPayload.qrEyeColor === "string" ? rawPayload.qrEyeColor : undefined;
    const qrForeground = (vCardStyle || restaurantStyle || cafeStyle) && typeof profileBranding.qrForeground === "string" ? profileBranding.qrForeground : readBrandIdentity(updated.payload)?.qrForeground;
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
    );

    return Response.json(
      { data: updated, qrImageDataUrl },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    return apiErrorResponse(error);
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
