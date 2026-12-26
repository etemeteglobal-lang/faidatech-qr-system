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
const bodySchema = querySchema.extend({ liked: z.boolean(), deviceKey: z.string().trim().min(8).max(128).optional() }).strict();
const VISITOR_COOKIE = "faidatech_menu_visitor";
const DEVICE_COOKIE = "faidatech_menu_device";
const DEVICE_KEY_PATTERN = /^[a-zA-Z0-9_-]{8,128}$/;

// One vote per device/visitor: identity is the first valid of
// (a) client-persisted deviceKey (localStorage — survives cookie blocking),
// (b) visitor cookie, (c) device cookie. The DB @@unique([qrCodeId, itemKey,
// visitorToken]) + upsert/deleteMany enforces a single row per identity, so
// aggregates count unique devices. Toggle semantics: liked=true upserts the
// device's one row (idempotent — repeat clicks never inflate the count);
// liked=false deletes only this device's row.
function deviceIdentity(request: NextRequest, supplied?: string): string {
  if (supplied && DEVICE_KEY_PATTERN.test(supplied)) return `dev:${supplied}`;
  const cookie = request.cookies.get(VISITOR_COOKIE)?.value ?? request.cookies.get(DEVICE_COOKIE)?.value;
  if (cookie && /^[a-f0-9-]{20,80}$/i.test(cookie)) return cookie;
  return randomUUID();
}
function isFreshIdentity(request: NextRequest, supplied?: string): boolean {
  if (supplied && DEVICE_KEY_PATTERN.test(supplied)) return false;
  const cookie = request.cookies.get(VISITOR_COOKIE)?.value ?? request.cookies.get(DEVICE_COOKIE)?.value;
  return !(cookie && /^[a-f0-9-]{20,80}$/i.test(cookie));
}

async function findQr(shortCode: string) {
  const qr = await prisma.qRCode.findFirst({ where: { shortCode, destinationType: "MENU", isActive: true, deletedAt: null, OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }] }, select: { id: true, organizationId: true } });
  if (!qr) throw new ApiError(404, "qr_not_found", "This menu is unavailable or has expired.");
  return qr;
}

// Batch keys arrive as repeated ?key=... (preferred: no separator collisions
// with JSON-encoded itemKeys) or a single comma-joined ?keys=a,b fallback.
function batchKeys(searchParams: URLSearchParams): { keys: string[] | null; deviceKey: string | undefined } {
  const repeated = searchParams.getAll("key").filter((value) => value.trim().length > 0);
  const joined = searchParams.get("keys");
  const keys = repeated.length ? repeated : joined === null ? null : joined.split(",").filter((value) => value.trim().length > 0);
  const deviceKey = searchParams.get("deviceKey") ?? undefined;
  return { keys, deviceKey };
}

function jsonResponse(request: NextRequest, suppliedDeviceKey: string | undefined, data: unknown): Response {
  const response = Response.json({ data }, { headers: { "Cache-Control": "no-store" } });
  if (isFreshIdentity(request, suppliedDeviceKey)) {
    const token = deviceIdentity(request, suppliedDeviceKey);
    response.headers.append("Set-Cookie", `${VISITOR_COOKIE}=${token}; Path=/; Max-Age=31536000; HttpOnly; SameSite=Lax; Secure`);
    response.headers.append("Set-Cookie", `${DEVICE_COOKIE}=${token}; Path=/; Max-Age=31536000; HttpOnly; SameSite=Lax; Secure`);
  }
  return response;
}

export async function GET(request: NextRequest): Promise<Response> {
  try {
    ensurePostgresConfigured();
    const shortCode = z.string().regex(SHORT_CODE_PATTERN).parse(request.nextUrl.searchParams.get("shortCode"));
    const qr = await findQr(shortCode);
    const { keys, deviceKey } = batchKeys(request.nextUrl.searchParams);
    const visitor = deviceIdentity(request, deviceKey);

    if (keys !== null) {
      // Tolerate legacy/over-long keys (e.g. restaurant keys embedding full
      // photo URLs): skip keys failing validation instead of 400-ing the
      // whole batch and locking every like button on the menu.
      const uniqueKeys = [...new Set(keys.map((key) => key.trim()).filter((key) => itemKeySchema.safeParse(key).success))];
      if (uniqueKeys.length > MAX_BATCH_KEYS) throw new ApiError(400, "validation_error", `At most ${MAX_BATCH_KEYS} item keys per request.`);
      // One aggregate query for the whole menu + one for this visitor's
      // likes — replaces N parallel per-item requests (the pool-pressure
      // source of transient 503s on menu load).
      const [grouped, mine] = await Promise.all([
        prisma.menuLike.groupBy({ by: ["itemKey"], where: { qrCodeId: qr.id, itemKey: { in: uniqueKeys } }, _count: { _all: true } }),
        prisma.menuLike.findMany({ where: { qrCodeId: qr.id, visitorToken: visitor, itemKey: { in: uniqueKeys } }, select: { itemKey: true } }),
      ]);
      const counts = new Map(grouped.map((row) => [row.itemKey, row._count._all]));
      const liked = new Set(mine.map((row) => row.itemKey));
      const items: Record<string, { count: number; liked: boolean }> = {};
      for (const itemKey of uniqueKeys) items[itemKey] = { count: counts.get(itemKey) ?? 0, liked: liked.has(itemKey) };
      return jsonResponse(request, deviceKey, { items });
    }

    const input = querySchema.parse({ shortCode, itemKey: request.nextUrl.searchParams.get("itemKey") });
    const [count, mine] = await Promise.all([
      prisma.menuLike.count({ where: { qrCodeId: qr.id, itemKey: input.itemKey } }),
      prisma.menuLike.findUnique({ where: { qrCodeId_itemKey_visitorToken: { qrCodeId: qr.id, itemKey: input.itemKey, visitorToken: visitor } }, select: { id: true } }),
    ]);
    return jsonResponse(request, deviceKey, { count, liked: Boolean(mine) });
  } catch (error) { return apiErrorResponse(error); }
}

export async function POST(request: NextRequest): Promise<Response> {
  try {
    ensurePostgresConfigured();
    const input = bodySchema.parse(await readJsonBody(request));
    const qr = await findQr(input.shortCode);
    const visitor = deviceIdentity(request, input.deviceKey);
    if (input.liked) {
      await prisma.menuLike.upsert({ where: { qrCodeId_itemKey_visitorToken: { qrCodeId: qr.id, itemKey: input.itemKey, visitorToken: visitor } }, create: { organizationId: qr.organizationId, qrCodeId: qr.id, itemKey: input.itemKey, visitorToken: visitor }, update: {} });
    } else {
      await prisma.menuLike.deleteMany({ where: { qrCodeId: qr.id, itemKey: input.itemKey, visitorToken: visitor } });
    }
    const count = await prisma.menuLike.count({ where: { qrCodeId: qr.id, itemKey: input.itemKey } });
    // Confirm from the DB (not the request echo) so the client always
    // converges to the real aggregate + this device's recorded state.
    const mine = await prisma.menuLike.findUnique({ where: { qrCodeId_itemKey_visitorToken: { qrCodeId: qr.id, itemKey: input.itemKey, visitorToken: visitor } }, select: { id: true } });
    return jsonResponse(request, input.deviceKey, { count, liked: Boolean(mine) });
  } catch (error) { return apiErrorResponse(error); }
}
