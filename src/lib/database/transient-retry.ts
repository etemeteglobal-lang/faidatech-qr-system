const TRANSIENT_CODES = new Set([
  "P1001", // Can't reach database server
  "P1002", // Database server timed out
  "P1008", // Operation timed out
  "P1017", // Server closed connection
  "P2024", // Connection pool timed out
  "P2028", // Transaction API error (often a transient timeout/closed transaction)
  "P2034", // Serializable transaction conflict; the transaction was rolled back
  "P2037", // Too many database connections
  "ECONNRESET",
  "ECONNREFUSED",
  "ETIMEDOUT",
  "EHOSTUNREACH",
  "ENETUNREACH",
  "EPIPE",
  "57P01", // Admin shutdown
  "57P03", // Cannot connect now
  "53300", // Too many connections
  "08000",
  "08001",
  "08003",
  "08004",
  "08006",
  "08007",
  "08P01",
  "42P05", // Prepared statement already exists (transaction pooler incompatibility)
  "26000", // Prepared statement does not exist
]);

const CONNECTION_MESSAGE = /(?:connection (?:pool|to (?:the )?database|was|has been|terminated|closed|refused)|database server.*(?:timeout|unavailable)|can't reach database server|unable to connect to (?:the )?database|timed out fetching.*connection|socket hang up|connection reset|too many (?:database )?connections|pool.*(?:timeout|timed out))/i;
const PREPARED_STATEMENT_MESSAGE = /prepared statement.{0,100}(?:already exists|does not exist|not found|unsupported)|(?:already exists|does not exist).{0,100}prepared statement/i;
const SAFE_DIAGNOSTIC_CODE = /^(?:P\d{4}|E[A-Z]+|57P0[13]|53300|0800[0-7]|08P01|42P05|26000|DATABASE_POOL_TIMEOUT|DATABASE_NETWORK_FAILURE|DATABASE_PREPARED_STATEMENT)$/;

type ErrorNode = { code?: unknown; errorCode?: unknown; message?: unknown; cause?: unknown; meta?: unknown; originalCode?: unknown };

function errorNodes(error: unknown): ErrorNode[] {
  const nodes: ErrorNode[] = [];
  const queue: unknown[] = [error];
  const seen = new Set<object>();
  while (queue.length && nodes.length < 8) {
    const current = queue.shift();
    if (!current || typeof current !== "object" || seen.has(current)) continue;
    seen.add(current);
    const node = current as ErrorNode;
    nodes.push(node);
    queue.push(node.cause);
    queue.push(node.meta);
    if (node.meta && typeof node.meta === "object") {
      const meta = node.meta as Record<string, unknown>;
      queue.push(meta.code);
      queue.push(meta.driverAdapterError);
      queue.push(meta.cause);
    }
  }
  return nodes;
}

function findErrorCode(error: unknown): string | null {
  for (const node of errorNodes(error)) {
    const candidate = typeof node.code === "string" ? node.code.toUpperCase()
      : typeof node.errorCode === "string" ? node.errorCode.toUpperCase()
        : typeof node.originalCode === "string" ? node.originalCode.toUpperCase()
        : null;
    if (candidate && (TRANSIENT_CODES.has(candidate) || /^P\d{4}$/.test(candidate) || /^08[A-Z0-9]{3}$/.test(candidate))) return candidate;
    if (typeof node.message === "string") {
      const match = node.message.match(/\b(?:P\d{4}|ECONNRESET|ECONNREFUSED|ETIMEDOUT|EHOSTUNREACH|ENETUNREACH|EPIPE|57P01|57P03|53300|08000|08001|08003|08004|08006|08007|08P01|42P05|26000)\b/i);
      if (match) return match[0].toUpperCase();
    }
  }
  return null;
}

export function isTransientDatabaseError(error: unknown): boolean {
  const nodes = errorNodes(error);
  // P2010 is a raw-query execution failure, not inherently transient; preserve it
  // for explicit diagnostics instead of retrying a malformed/unsupported query.
  if (findErrorCode(error) === "P2010") return false;
  if (nodes.some((node) => typeof node.message === "string" && PREPARED_STATEMENT_MESSAGE.test(node.message))) return true;
  const code = findErrorCode(error);
  if (code && TRANSIENT_CODES.has(code)) return true;
  return nodes.some((node) => typeof node.message === "string" && CONNECTION_MESSAGE.test(node.message));
}

export function databaseDiagnosticCode(error: unknown): string {
  const messages = errorNodes(error).map((node) => typeof node.message === "string" ? node.message : "").join(" ");
  if (PREPARED_STATEMENT_MESSAGE.test(messages)) return "DATABASE_PREPARED_STATEMENT";
  const code = findErrorCode(error);
  if (code === "P2010") return "P2010";
  if (code && SAFE_DIAGNOSTIC_CODE.test(code)) return code;
  if (/(?:connection pool|pool.*(?:timeout|timed out)|timed out fetching.*connection)/i.test(messages)) return "DATABASE_POOL_TIMEOUT";
  if (/(?:ECONN|socket|can't reach database|unable to connect|connection reset|connection refused|unreachable)/i.test(messages)) return "DATABASE_NETWORK_FAILURE";
  return "DATABASE_UNKNOWN";
}

export async function withTransientDatabaseRetry<T>(operation: () => Promise<T>): Promise<T> {
  const maxAttempts = 3;
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await operation();
    } catch (error) {
      if (!isTransientDatabaseError(error) || attempt >= maxAttempts) throw error;
      const exponentialDelayMs = 120 * 2 ** (attempt - 1);
      const jitterMs = Math.floor(Math.random() * 120);
      await new Promise((resolve) => setTimeout(resolve, exponentialDelayMs + jitterMs));
    }
  }
}
