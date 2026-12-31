import { randomUUID } from "node:crypto";
import { apiErrorResponse } from "@/lib/api/errors";
import { withTransientDatabaseRetry } from "@/lib/database/transient-retry";
import { ensurePostgresConfigured, prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(): Promise<Response> {
  const requestId = randomUUID();
  let stage = "database_configuration";
  try {
    ensurePostgresConfigured();
    stage = "database_connection_check";
    await withTransientDatabaseRetry(() => prisma.$queryRaw`SELECT 1`);
    return Response.json(
      { status: "ok", database: "ok" },
      { status: 200, headers: { "Cache-Control": "no-store", "X-Request-Id": requestId } },
    );
  } catch (error) {
    return apiErrorResponse(error, { requestId, stage });
  }
}
