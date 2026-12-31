import { randomUUID } from "node:crypto";
import { ZodError } from "zod";
import { databaseDiagnosticCode, isTransientDatabaseError } from "@/lib/database/transient-retry";

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

function safeStage(stage?: string): string | undefined {
  return stage && /^[a-z0-9:_-]{1,48}$/i.test(stage) ? stage : undefined;
}

export function apiErrorResponse(error: unknown, options: { requestId?: string; stage?: string } = {}): Response {
  const requestId = options.requestId;
  const stage = safeStage(options.stage);
  const requestHeaders: Record<string, string> = requestId ? { "X-Request-Id": requestId } : {};

  if (error instanceof ApiError) {
    const errorRequestId = error.status === 503 ? requestId ?? randomUUID() : requestId;
    return Response.json(
      {
        error: { code: error.code, message: error.message, ...(errorRequestId ? { requestId: errorRequestId } : {}), ...(error.status === 503 && stage ? { stage } : {}) },
        ...(error.status === 503 ? { code: error.code, ...(stage ? { stage } : {}), ...(errorRequestId ? { requestId: errorRequestId } : {}) } : {}),
      },
      { status: error.status, headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", ...(errorRequestId ? { "X-Request-Id": errorRequestId } : requestHeaders) } },
    );
  }

  if (error instanceof ZodError) {
    return Response.json(
      {
        error: {
          code: "validation_error",
          message: "The request did not match the expected input.",
          issues: error.issues.map((issue) => ({
            path: issue.path.join("."),
            message: issue.message,
          })),
        },
      },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  if (error instanceof Error && /DATABASE_URL or POSTGRES_URL is not configured|POSTGRES_URL or DATABASE_URL is not configured|POSTGRES_URL is not configured/.test(error.message)) {
    const errorRequestId = requestId ?? randomUUID();
    return Response.json(
      {
        error: {
          code: "database_not_configured",
          message: "Configure the external PostgreSQL connection before using QR services.",
          requestId: errorRequestId,
          ...(stage ? { stage } : {}),
        },
        code: "database_not_configured",
        ...(stage ? { stage } : {}),
        requestId: errorRequestId,
      },
      { status: 503, headers: { "Cache-Control": "no-store", "X-Request-Id": errorRequestId } },
    );
  }

  if (error instanceof Error && error.name.startsWith("PrismaClient") && databaseDiagnosticCode(error) === "P2010") {
    const errorRequestId = requestId ?? randomUUID();
    console.error(JSON.stringify({ event: "database_query_failure", requestId: errorRequestId, diagnosticCode: "P2010", ...(stage ? { stage } : {}) }));
    return Response.json(
      {
        error: { code: "database_query_failure", message: "The database query could not be completed.", diagnosticCode: "P2010", requestId: errorRequestId, ...(stage ? { stage } : {}) },
        code: "P2010",
        ...(stage ? { stage } : {}),
        requestId: errorRequestId,
      },
      { status: 503, headers: { "Cache-Control": "no-store", "X-Request-Id": errorRequestId } },
    );
  }

  if (isTransientDatabaseError(error)) {
    const errorRequestId = requestId ?? randomUUID();
    const diagnosticCode = databaseDiagnosticCode(error);
    console.error(JSON.stringify({ event: "database_transient_failure", requestId: errorRequestId, diagnosticCode, ...(stage ? { stage } : {}) }));
    return Response.json(
      {
        error: { code: "database_temporarily_unavailable", message: "The database is temporarily unavailable.", diagnosticCode, requestId: errorRequestId, ...(stage ? { stage } : {}) },
        code: diagnosticCode,
        ...(stage ? { stage } : {}),
        requestId: errorRequestId,
      },
      { status: 503, headers: { "Cache-Control": "no-store", "X-Request-Id": errorRequestId } },
    );
  }

  if (error instanceof Error && error.name.startsWith("PrismaClient")) {
    const errorRequestId = requestId ?? randomUUID();
    const diagnosticCode = databaseDiagnosticCode(error);
    console.error(JSON.stringify({ event: "database_request_failure", requestId: errorRequestId, diagnosticCode, ...(stage ? { stage } : {}) }));
    return Response.json(
      {
        error: { code: "database_unavailable", message: "The database is temporarily unavailable.", diagnosticCode, requestId: errorRequestId, ...(stage ? { stage } : {}) },
        code: diagnosticCode,
        ...(stage ? { stage } : {}),
        requestId: errorRequestId,
      },
      { status: 503, headers: { "Cache-Control": "no-store", "X-Request-Id": errorRequestId } },
    );
  }

  console.error(JSON.stringify({ event: "api_request_failure", ...(requestId ? { requestId } : {}), ...(stage ? { stage } : {}), errorName: error instanceof Error ? error.name : "UnknownError" }));
  return Response.json(
    { error: { code: "internal_error", message: "The request could not be completed." } },
    { status: 500, headers: { "Cache-Control": "no-store", ...requestHeaders } },
  );
}

export async function readJsonBody(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new ApiError(400, "invalid_json", "Request body must be valid JSON.");
  }
}
