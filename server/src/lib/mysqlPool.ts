/**
 * Límites de pool MySQL/MariaDB por proceso Node.
 * Sin tope, Prisma usa CPUs*2+1 y express-mysql-session abría 15 conexiones idle.
 */

export function ensureMysqlUrlConnectionLimit(databaseUrl: string, limit: number): string {
  const u = new URL(databaseUrl);
  if (!u.searchParams.has("connection_limit")) {
    u.searchParams.set("connection_limit", String(limit));
  }
  return u.toString();
}

function readPositiveIntEnv(name: string, fallback: number): number {
  const raw = process.env[name]?.trim();
  if (!raw) return fallback;
  const n = Number(raw);
  return Number.isInteger(n) && n > 0 ? n : fallback;
}

/** Pool Prisma por proceso Node. Override: PRISMA_CONNECTION_LIMIT. */
export const prismaConnectionLimit = readPositiveIntEnv("PRISMA_CONNECTION_LIMIT", 6);

/** Pool mysql2 del store de sesiones por proceso Node. Override: SESSION_MYSQL_CONNECTION_LIMIT. */
export const sessionMysqlConnectionLimit = readPositiveIntEnv("SESSION_MYSQL_CONNECTION_LIMIT", 3);
