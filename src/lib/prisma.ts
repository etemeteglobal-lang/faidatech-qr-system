import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

function getRuntimePostgresUrl(): string | undefined {
  // DATABASE_URL is the canonical runtime setting; POSTGRES_URL remains a fallback
  // for deployments that have not yet migrated their environment variable name.
  const configuredUrl = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!configuredUrl) return undefined;

  try {
    const url = new URL(configuredUrl);
    if (url.protocol !== "postgres:" && url.protocol !== "postgresql:") {
      return configuredUrl;
    }

    url.searchParams.set("sslmode", url.searchParams.get("sslmode") || "require");
    const isSupabaseTransactionPooler =
      url.hostname.endsWith(".pooler.supabase.com") && url.port === "6543";
    if (isSupabaseTransactionPooler) {
      // Supavisor's transaction mode must avoid session-scoped prepared statements
      // and should keep a serverless process to one checked-out DB connection.
      if (!url.searchParams.has("pgbouncer")) url.searchParams.set("pgbouncer", "true");
      if (!url.searchParams.has("connection_limit")) url.searchParams.set("connection_limit", "1");
      if (!url.searchParams.has("connect_timeout")) url.searchParams.set("connect_timeout", "10");
      if (!url.searchParams.has("pool_timeout")) url.searchParams.set("pool_timeout", "5");
    }
    return url.toString();
  } catch {
    // Leave malformed values to Prisma's validator; never echo the DSN.
    return configuredUrl;
  }
}

const datasourceUrl = getRuntimePostgresUrl();
const prismaLog: Array<"error" | "warn"> =
  process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"];

function createPrismaClient(): PrismaClient {
  if (datasourceUrl) {
    return new PrismaClient({
      datasources: { db: { url: datasourceUrl } },
      log: prismaLog,
    });
  }

  return new PrismaClient({ log: prismaLog });
}

// Reuse one client per warm serverless isolate, including production invocations.
// Never disconnect per request: doing so defeats pooling and adds connection churn.
export const prisma = globalForPrisma.prisma ?? createPrismaClient();
globalForPrisma.prisma = prisma;

export function ensurePostgresConfigured(): void {
  if (!process.env.DATABASE_URL && !process.env.POSTGRES_URL) {
    throw new Error("DATABASE_URL or POSTGRES_URL is not configured");
  }
}
