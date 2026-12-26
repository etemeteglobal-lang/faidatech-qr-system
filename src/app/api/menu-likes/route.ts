import { randomUUID } from "node:crypto";
import type { NextRequest } from "next/server";
import { z } from "zod";
import { ApiError, apiErrorResponse, readJsonBody } from "@/lib/api/errors";
import { ensurePostgresConfigured, prisma } from "@/lib/prisma";
import { SHORT_CODE_PATTERN } from "@/lib/qr/short-code";

// Always read the shared DB aggregate at request time; never cache or
// prerender counts (a cached/static GET would freeze per-moment counts).
export const dynamic = "force-dynamic";

const itemKeySchema = z.string().trim().min(1).max(512);
const MAX_BATCH_KEYS = 200;
const querySchema = z.object({ shortCode: z.string().regex(SHORT_CODE_PATTERN), itemKey: itemKeySchema });
const bodySchema = querySchema.extend({ liked: z.boolean() }).strict();
const VISITOR_COOKIE = "faidatech_menu_visitor";

function visitorToken(request: NextRequest): { token: string; fresh: boolean } {
  const current = request.cookies.get(VISITOR_COOKIE)?.value;
  return current && /^[a-f0-9-]{20,80}$/i.test(current) ? { token: current, fresh: false } : { token: randomUUID(), fresh: true };
}
function withVisitorCookie(response: Response, token: string, fresh: boolean): Response {
  if (fresh) response.headers.append("Set-Cookie", `${VISITOR_COOKIE}=${token}; Path=/; Max-Age=31536000; HttpOnly; SameSite=Lax; Secure`);
  return response;
}
async function findQr(shortCode: string) {
  const qr = await prisma.qRCode.findFirst({ where: { shortCode, destinationType: "MENU", isActive: true, deletedAt: null, OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }] }, select: { id: true, organizationId: true } });
  if (!qr) throw new ApiError(404, "qr_not_found", "This menu is unavailable or has expired.");
  return qr;
}

// Batch keys arrive as repeated ?key=... (preferred: no separator collisions
// with JSON-encoded itemKeys) or a single comma-joined ?keys=a,b fallback.
function batchKeys(searchParams: URLSearchParams): string[] | null {
  const repeated = searchParams.getAll("key").filter((value) => value.trim().length > 0);
  if (repeated.length) return repeated;
  const joined = searchParams.get("keys");
  if (joined === null) return null;
  return joined.split(",").filter((value) => value.trim().length > 0);
}

export async function GET(request: NextRequest): Promise<Response> {
  try {
    ensurePostgresConfigured();
    const shortCode = z.string().regex(SHORT_CODE_PATTERN).parse(request.nextUrl.searchParams.get("shortCode"));
    const qr = await findQr(shortCode);
    const visitor = visitorToken(request);

    const keys = batchKeys(request.nextUrl.searchParams);
    if (keys !== null) {
      const uniqueKeys = [...new Set(keys.map((key) => itemKeySchema.parse(key)))];
      if (uniqueKeys.length > MAX_BATCH_KEYS) throw new ApiError(400, "validation_error", `At most ${MAX_BATCH_KEYS} item keys per request.`);
      // One aggregate query for the whole menu + one for this visitor's
      // likes — replaces N parallel per-item requests (the pool-pressure
      // source of transient 503s on menu load).
      const [grouped, mine] = await Promise.all([
        prisma.menuLike.groupBy({ by: ["itemKey"], where: { qrCodeId: qr.id, itemKey: { in: uniqueKeys } }, _count: { _all: true } }),
        prisma.menuLike.findMany({ where: { qrCodeId: qr.id, visitorToken: visitor.token, itemKey: { in: uniqueKeys } }, select: { itemKey: true } }),
      ]);
      const counts = new Map(grouped.map((row) => [row.itemKey, row._count._all]));
      const liked = new Set(mine.map((row) => row.itemKey));
      const items: Record<string, { count: number; liked: boolean }> = {};
      for (const itemKey of uniqueKeys) items[itemKey] = { count: counts.get(itemKey) ?? 0, liked: liked.has(itemKey) };
      return withVisitorCookie(Response.json({ data: { items } }, { headers: { "Cache-Control": "no-store" } }), visitor.token, visitor.fresh);
    }

    const input = querySchema.parse({ shortCode, itemKey: request.nextUrl.searchParams.get("itemKey") });
    const [count, mine] = await Promise.all([
      prisma.menuLike.count({ where: { qrCodeId: qr.id, itemKey: input.itemKey } }),
      prisma.menuLike.findUnique({ where: { qrCodeId_itemKey_visitorToken: { qrCodeId: qr.id, itemKey: input.itemKey, visitorToken: visitor.token } }, select: { id: true } }),
    ]);
    return withVisitorCookie(Response.json({ data: { count, liked: Boolean(mine) } }, { headers: { "Cache-Control": "no-store" } }), visitor.token, visitor.fresh);
  } catch (error) { return apiErrorResponse(error); }
}

export async function POST(request: NextRequest): Promise<Response> {
  try {
    ensurePostgresConfigured();
    const input = bodySchema.parse(await readJsonBody(request));
    const qr = await findQr(input.shortCode);
    const visitor = visitorToken(request);
    if (input.liked) {
      await prisma.menuLike.upsert({ where: { qrCodeId_itemKey_visitorToken: { qrCodeId: qr.id, itemKey: input.itemKey, visitorToken: visitor.token } }, create: { organizationId: qr.organizationId, qrCodeId: qr.id, itemKey: input.itemKey, visitorToken: visitor.token }, update: {} });
    } else {
      await prisma.menuLike.deleteMany({ where: { qrCodeId: qr.id, itemKey: input.itemKey, visitorToken: visitor.token } });
    }
    const count = await prisma.menuLike.count({ where: { qrCodeId: qr.id, itemKey: input.itemKey } });
    return withVisitorCookie(Response.json({ data: { count, liked: input.liked } }, { headers: { "Cache-Control": "no-store" } }), visitor.token, visitor.fresh);
  } catch (error) { return apiErrorResponse(error); }
}
