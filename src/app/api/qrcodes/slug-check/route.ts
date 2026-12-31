import type { NextRequest } from "next/server";
import { z } from "zod";
import { ApiError, apiErrorResponse } from "@/lib/api/errors";
import { requireTenantContext } from "@/lib/auth/tenant-context";
import { ensurePostgresConfigured, prisma } from "@/lib/prisma";
import { isReservedPublicSlug, normalizePublicSlug, suggestPublicSlugs } from "@/lib/qr/public-slug";

const idSchema = z.string().cuid();

export const runtime = "nodejs";

async function isAvailable(slug: string, excludingQrCodeId?: string): Promise<boolean> {
  if (!slug || isReservedPublicSlug(slug)) return false;
  const [current, previous] = await Promise.all([
    prisma.qRCode.findUnique({ where: { slug }, select: { id: true } }),
    prisma.qRCodeSlugHistory.findUnique({ where: { slug }, select: { qrCodeId: true } }),
  ]);
  return (!current || current.id === excludingQrCodeId) && (!previous || previous.qrCodeId === excludingQrCodeId);
}

export async function GET(request: NextRequest): Promise<Response> {
  try {
    const tenant = await requireTenantContext(request);
    ensurePostgresConfigured();
    const rawSlug = request.nextUrl.searchParams.get("slug") ?? "";
    const slug = normalizePublicSlug(rawSlug);
    const rawExcludeId = request.nextUrl.searchParams.get("excludeId")?.trim();
    const excludeId = rawExcludeId ? idSchema.parse(rawExcludeId) : undefined;
    if (excludeId) {
      const owned = await prisma.qRCode.findFirst({
        where: { id: excludeId, organizationId: tenant.organizationId, deletedAt: null },
        select: { id: true },
      });
      if (!owned) throw new ApiError(404, "qr_not_found", "QR code not found.");
    }

    const available = await isAvailable(slug, excludeId);
    const suggestionCandidates = suggestPublicSlugs(slug || rawSlug || "business");
    const suggestionAvailability = await Promise.all(suggestionCandidates.map(async (candidate) => ({
      slug: candidate,
      available: await isAvailable(candidate, excludeId),
    })));
    const suggestions = suggestionAvailability
      .filter((candidate) => candidate.available && candidate.slug !== slug)
      .slice(0, 3)
      .map((candidate) => candidate.slug);

    return Response.json(
      { data: { slug, available, reserved: isReservedPublicSlug(slug), suggestions } },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    return apiErrorResponse(error);
  }
}
