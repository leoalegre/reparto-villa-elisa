import type { Request, Response, NextFunction } from "express";
import { ZodSchema } from "zod";
import { ERR_DATOS_INVALIDOS } from "../utils/errores.js";

/**
 * Express middleware factory que valida req.body contra un schema Zod.
 * Si la validacion falla, responde 400 con el primer mensaje de error.
 * Si pasa, reemplaza req.body con los datos parseados (strip de campos extra).
 */
export function validateBody(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const firstError = result.error.issues[0];
      const msg = firstError?.message || ERR_DATOS_INVALIDOS;
      res.status(400).json({ error: msg });
      return;
    }
    req.body = result.data;
    next();
  };
}

/**
 * Valida req.query contra un schema Zod.
 * Si pasa, reemplaza req.query con los datos parseados (coerced types).
 */
export function validateQuery(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.query);
    if (!result.success) {
      const firstError = result.error.issues[0];
      const msg = firstError?.message || ERR_DATOS_INVALIDOS;
      res.status(400).json({ error: msg });
      return;
    }
    (req as unknown as { query: typeof result.data }).query = result.data;
    next();
  };
}
