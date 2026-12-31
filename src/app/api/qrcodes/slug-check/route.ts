import { randomUUID } from "node:crypto";
import type { NextRequest } from "next/server";
import { z } from "zod";
import { ApiError, apiErrorResponse } from "@/lib/api/errors";
import { requireTenantContext } from "@/lib/auth/tenant-context";
import { withTransientDatabaseRetry } from "@/lib/database/transient-retry";
import { ensurePostgresConfigured, prisma } from "@/lib/prisma";
import { isReservedPublicSlug, suggestPublicSlugs, validateOptionalPublicSlug } from "@/lib/qr/public-slug";

const idSchema = z.string().cuid();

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
      stage = "input_validation";
      const rawSlug = request.nextUrl.searchParams.get("slug") ?? "";
      const slugValidation = validateOptionalPublicSlug(rawSlug);
      if (slugValidation.invalid) throw new ApiError(400, "slug_invalid", "Enter a valid handle using letters, numbers, and hyphens.");
      const slug = slugValidation.slug ?? "";
      const rawExcludeId = request.nextUrl.searchParams.get("excludeId")?.trim();
      const excludeId = rawExcludeId ? idSchema.parse(rawExcludeId) : undefined;

      if (excludeId) {
        stage = "slug_owner_check";
        const owned = await prisma.qRCode.findFirst({
          where: { id: excludeId, organizationId: tenant.organizationId, deletedAt: null },
          select: { id: true },
        });
        if (!owned) throw new ApiError(404, "qr_not_found", "QR code not found.");
      }

      if (!slug) {
        return Response.json(
          { data: { slug: "", available: true, reserved: false, suggestions: [] } },
          { headers: { "Cache-Control": "private, no-store", "X-Request-Id": requestId } },
        );
      }

      const suggestionCandidates = suggestPublicSlugs(slug || rawSlug || "business");
      const candidates = [...new Set([slug, ...suggestionCandidates].filter(Boolean))].slice(0, 12);
      const reserved = isReservedPublicSlug(slug);
      let occupied = new Set<string>();

      if (candidates.length) {
        stage = "slug_availability_batch";
        // Read active and historical slugs in two bounded sequential queries, rather than
        // issuing two database requests for every candidate in parallel.
        const current = await prisma.qRCode.findMany({
          where: { slug: { in: candidates }, ...(excludeId ? { id: { not: excludeId } } : {}) },
          select: { slug: true },
        });
        const previous = await prisma.qRCodeSlugHistory.findMany({
          where: { slug: { in: candidates }, ...(excludeId ? { qrCodeId: { not: excludeId } } : {}) },
          select: { slug: true },
        });
        occupied = new Set([...current, ...previous].flatMap((record) => record.slug ? [record.slug] : []));
      }

      const available = Boolean(slug) && !reserved && !occupied.has(slug);
      const suggestions = suggestionCandidates
        .filter((candidate) => candidate !== slug && !isReservedPublicSlug(candidate) && !occupied.has(candidate))
        .slice(0, 3);
      return Response.json(
        { data: { slug, available, reserved, suggestions } },
        { headers: { "Cache-Control": "private, no-store", "X-Request-Id": requestId } },
      );
    });
  } catch (error) {
    return apiErrorResponse(error, { requestId, stage });
  }
}
