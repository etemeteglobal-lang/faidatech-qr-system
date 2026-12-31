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

function safeStage(stage?: string): string {
  return stage && /^[a-z0-9:_-]{1,48}$/i.test(stage) ? stage : "request";
}

export function apiErrorResponse(error: unknown, options: { requestId?: string; stage?: string } = {}): Response {
  const requestId = options.requestId ?? randomUUID();
  const stage = safeStage(options.stage);
  const headers = { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "X-Request-Id": requestId };

  if (error instanceof ApiError) {
    return Response.json(
      { error: { code: error.code, message: error.message, requestId, stage }, code: error.code, stage, requestId },
      { status: error.status, headers },
    );
  }

  if (error instanceof ZodError) {
    return Response.json(
      {
        error: {
          code: "validation_error",
          message: "The request did not match the expected input.",
          issues: error.issues.map((issue) => ({ path: issue.path.join("."), message: issue.message })),
          requestId,
          stage,
        },
        code: "validation_error",
        stage,
        requestId,
      },
      { status: 400, headers },
    );
  }

  if (error instanceof Error && /DATABASE_URL or POSTGRES_URL is not configured|POSTGRES_URL or DATABASE_URL is not configured|POSTGRES_URL is not configured/.test(error.message)) {
    console.error(JSON.stringify({ event: "database_not_configured", requestId, stage }));
    return Response.json(
      { error: { code: "database_not_configured", message: "Configure the external PostgreSQL connection before using QR services.", requestId, stage }, code: "database_not_configured", stage, requestId },
      { status: 503, headers },
    );
  }

  if (error instanceof Error && error.name.startsWith("PrismaClient") && databaseDiagnosticCode(error) === "P2010") {
    console.error(JSON.stringify({ event: "database_query_failure", requestId, diagnosticCode: "P2010", stage }));
    return Response.json(
      { error: { code: "database_query_failure", message: "The database query could not be completed.", diagnosticCode: "P2010", requestId, stage }, code: "P2010", stage, requestId },
      { status: 500, headers },
    );
  }

  if (isTransientDatabaseError(error)) {
    const diagnosticCode = databaseDiagnosticCode(error);
    console.error(JSON.stringify({ event: "database_transient_failure", requestId, diagnosticCode, stage }));
    return Response.json(
      { error: { code: "database_temporarily_unavailable", message: "The database is temporarily unavailable.", diagnosticCode, requestId, stage }, code: diagnosticCode, stage, requestId },
      { status: 503, headers },
    );
  }

  if (error instanceof Error && error.name.startsWith("PrismaClient")) {
    const diagnosticCode = databaseDiagnosticCode(error);
    console.error(JSON.stringify({ event: "database_request_failure", requestId, diagnosticCode, stage }));
    return Response.json(
      { error: { code: "database_unavailable", message: "The database request could not be completed.", diagnosticCode, requestId, stage }, code: diagnosticCode, stage, requestId },
      { status: 503, headers },
    );
  }

  console.error(JSON.stringify({ event: "api_request_failure", requestId, stage, errorName: error instanceof Error ? error.name : "UnknownError" }));
  return Response.json(
    { error: { code: "internal_error", message: "The request could not be completed.", requestId, stage }, code: "internal_error", stage, requestId },
    { status: 500, headers },
  );
}

export async function readJsonBody(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new ApiError(400, "invalid_json", "Request body must be valid JSON.");
  }
}
