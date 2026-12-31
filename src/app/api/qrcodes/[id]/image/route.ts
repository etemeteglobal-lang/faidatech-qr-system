import type { NextRequest } from "next/server";
import { z } from "zod";
import { ApiError, apiErrorResponse } from "@/lib/api/errors";
import { requireTenantContext } from "@/lib/auth/tenant-context";
import { ensurePostgresConfigured, prisma } from "@/lib/prisma";
import { readBrandIdentity } from "@/lib/qr/brand";
import { generateQrPng, generateQrSvg } from "@/lib/qr/qr-image";

const idSchema = z.string().cuid();
const formatSchema = z.enum(["png", "svg"]);

export const runtime = "nodejs";
// 4K PNG rasterization needs headroom beyond the default route timeout.
export const maxDuration = 60;

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(request: NextRequest, context: RouteContext): Promise<Response> {
  try {
    const tenant = await requireTenantContext(request);
    ensurePostgresConfigured();
    const id = idSchema.parse((await context.params).id);
    const format = formatSchema.parse(new URL(request.url).searchParams.get("format") ?? "png");
    const qrCode = await prisma.qRCode.findFirst({
      where: { id, organizationId: tenant.organizationId, deletedAt: null },
      select: { shortCode: true, slug: true, payload: true, destinationType: true },
    });

    if (!qrCode) {
      throw new ApiError(404, "qr_not_found", "QR code not found.");
    }

    const rawPayload = qrCode.payload && typeof qrCode.payload === "object" && !Array.isArray(qrCode.payload) ? qrCode.payload as Record<string, unknown> : {};
    const qrBackground = typeof rawPayload.qrPageBackground === "string" ? rawPayload.qrPageBackground : undefined;
    const profileBranding = rawPayload.branding && typeof rawPayload.branding === "object" ? rawPayload.branding as Record<string, unknown> : {};
    const profileStyle = qrCode.destinationType === "SECTOR_PROFILE";
    const quickLinkStyle = qrCode.destinationType === "URL" && rawPayload.quickLink === true;
    const vCardStyle = qrCode.destinationType === "VCARD";
    const restaurantStyle = qrCode.destinationType === "MENU" && typeof rawPayload.restaurantExperience === "object" && rawPayload.restaurantExperience !== null;
    const cafeStyle = qrCode.destinationType === "MENU" && ["cafeExperience", "bakeryExperience", "fastFoodExperience", "juiceExperience", "loungeExperience", "cateringExperience"].some((key) => typeof rawPayload[key] === "object" && rawPayload[key] !== null);
    const menuStyle = qrCode.destinationType === "MENU";
    const useStoredStyle = profileStyle || quickLinkStyle || vCardStyle || restaurantStyle || cafeStyle || menuStyle;
    const qrForeground = (vCardStyle || restaurantStyle || cafeStyle || menuStyle) && typeof profileBranding.qrForeground === "string" ? profileBranding.qrForeground : readBrandIdentity(qrCode.payload)?.qrForeground;
    const profileLogoUrl = useStoredStyle && typeof profileBranding.logoUrl === "string" ? profileBranding.logoUrl : undefined;
    const profileLogoPlacement = useStoredStyle && ["none", "center", "above"].includes(String(rawPayload.qrLogoPlacement)) ? rawPayload.qrLogoPlacement as "none" | "center" | "above" : "none";
    const profileQrDots = useStoredStyle && typeof rawPayload.qrDots === "string" ? rawPayload.qrDots : undefined;
    const profileQrFrame = useStoredStyle && typeof rawPayload.qrFrame === "string" ? rawPayload.qrFrame : undefined;
    const profileQrEyeColor = useStoredStyle && typeof rawPayload.qrEyeColor === "string" ? rawPayload.qrEyeColor : undefined;
    const body = format === "svg"
      ? await generateQrSvg(qrCode.shortCode, qrForeground, qrBackground, profileLogoUrl, profileLogoPlacement, profileQrDots, profileQrFrame, profileQrEyeColor, vCardStyle, qrCode.slug)
      : new Uint8Array(await generateQrPng(qrCode.shortCode, qrForeground, qrBackground, profileLogoUrl, profileLogoPlacement, profileQrDots, profileQrFrame, profileQrEyeColor, vCardStyle, qrCode.slug));
    const contentType = format === "svg" ? "image/svg+xml; charset=utf-8" : "image/png";
    return new Response(body, {
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": `attachment; filename="faidatech-${qrCode.shortCode}.${format}"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
