export function isDatabaseUnavailable(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const detail = error as { code?: unknown; message?: unknown; cause?: unknown };
  if (["P1001", "P1002", "P1017", "P2024", "ER_USER_LIMIT_REACHED", "ECONNREFUSED", "ETIMEDOUT"].includes(String(detail.code))) {
    return true;
  }
  if (typeof detail.message === "string" && /pool timeout|failed to retrieve a connection|Can't reach database server|max_connections_per_hour/i.test(detail.message)) {
    return true;
  }
  return detail.cause !== error && isDatabaseUnavailable(detail.cause);
}
