import type { Request, Response, NextFunction } from "express";
import { logger } from "../lib/logger.js";
import { AppError } from "../utils/AppError.js";
import { ERR_ARCHIVO_DEMASIADO_GRANDE, ERR_ERROR_INTERNO } from "../utils/errores.js";

export function errorHandler(
  err: Error & { type?: string; status?: number },
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof AppError) {
    if (err.statusCode >= 500) {
      logger.error({ err: err.message, stack: err.stack }, "AppError (server)");
    }
    res.status(err.statusCode).json({ error: err.message });
    return;
  }

  logger.error(
    { err: err.message, name: err.name, stack: err.stack },
    "Error en request (revisar consola del servidor para el detalle)"
  );

  if (err.type === "entity.too.large") {
    res.status(413).json({ error: ERR_ARCHIVO_DEMASIADO_GRANDE });
    return;
  }
  res.status(500).json({ error: ERR_ERROR_INTERNO });
}
