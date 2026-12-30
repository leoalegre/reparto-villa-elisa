import { PrismaClient } from "@prisma/client";
import { logger } from "./logger.js";
import { ensureMysqlUrlConnectionLimit, prismaConnectionLimit } from "./mysqlPool.js";

const rawDatabaseUrl = process.env.DATABASE_URL;
if (!rawDatabaseUrl) {
  throw new Error("Variable de entorno requerida: DATABASE_URL");
}
const databaseUrl = ensureMysqlUrlConnectionLimit(rawDatabaseUrl, prismaConnectionLimit);

export const prisma = new PrismaClient({
  datasources: { db: { url: databaseUrl } },
  log: [
    { emit: "event", level: "error" },
    { emit: "event", level: "warn" },
  ],
});

prisma.$on("error" as never, (e: unknown) => {
  logger.error(e, "Prisma error");
});
prisma.$on("warn" as never, (e: unknown) => {
  logger.warn(e, "Prisma warning");
});

/**
 * Verifica la conexión a la base de datos ejecutando una query trivial.
 * Útil para health-checks y monitoreo.
 */
export async function checkDbConnection(): Promise<boolean> {
  try {
    /* Raw SQL: query trivial para health-check; ORM no ofrece ping nativo. */
    await prisma.$queryRaw`SELECT 1`;
    return true;
  } catch {
    return false;
  }
}
