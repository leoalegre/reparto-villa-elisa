import { logger } from "./logger.js";

export type AuditAction = "login" | "login.failed" | "logout" | "usuario.clave_reset" | "usuario.clave_reset.failed" | "usuario.recuperar_solicitar" | "sistema";
export function logAudit(
  action: AuditAction,
  userId: number | undefined,
  resource?: string,
  details?: Record<string, unknown>
) {
  logger.info(
    {
      audit: true,
      action,
      userId: userId ?? null,
      resource: resource ?? null,
      ...details,
    },
    `[audit] ${action}${resource ? ` ${resource}` : ""}`
  );
}
