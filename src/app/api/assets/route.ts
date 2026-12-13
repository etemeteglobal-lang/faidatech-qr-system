import type { NextRequest } from "next/server";
import { POST as uploadLogo } from "@/app/api/assets/logo/route";
import { ApiError, apiErrorResponse } from "@/lib/api/errors";
import { requireTenantContext } from "@/lib/auth/tenant-context";
import { getBillingSnapshot } from "@/lib/billing/entitlements";
import { cleanupUnreferencedTenantAssets, reconcileTenantStorageUsage } from "@/lib/storage/tenant-assets";

export const runtime = "nodejs";

export async function POST(request: NextRequest): Promise<Response> {
  return uploadLogo(request);
}

export async function DELETE(request: NextRequest): Promise<Response> {
  try {
    const tenant = await requireTenantContext(request);
    const body = await request.json().catch(() => null) as { url?: unknown } | null;
    if (typeof body?.url !== "string" || !body.url.trim()) throw new ApiError(400, "asset_url_required", "An uploaded asset URL is required.");
    const removedKeys = await cleanupUnreferencedTenantAssets(tenant.organizationId, [body.url.trim()]);
    const snapshot = await getBillingSnapshot(tenant.organizationId);
    if (snapshot?.quota) await reconcileTenantStorageUsage(tenant.organizationId, snapshot.plan.id);
    return Response.json({ data: { removed: removedKeys.length > 0 } }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
