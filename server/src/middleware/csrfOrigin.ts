/**
 * Mitigación CSRF: verificar que requests mutantes (POST, PUT, PATCH, DELETE)
 * vengan de un origen permitido (Origin o Referer).
 */
import type { Request, Response, NextFunction } from "express";
import { config } from "../config.js";
import { ERR_ORIGEN_NO_PERMITIDO, ERR_FALTA_HEADER_ORIGEN } from "../utils/errores.js";

function getOriginFromReferer(referer: string): string | null {
  try {
    const u = new URL(referer);
    return u.origin;
  } catch {
    return null;
  }
}

export function csrfOriginCheck(req: Request, res: Response, next: NextFunction): void {
  const method = req.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
    return next();
  }
  // Login es público; no exigir Origin (el rate limit ya lo protege)
  if (req.path.endsWith("/auth/login") || req.path.endsWith("/auth/login/")) {
    return next();
  }

  const origin = req.get("Origin");
  const referer = req.get("Referer");

  if (origin) {
    if (!config.corsAllowOrigin(origin)) {
      res.status(403).json({ error: ERR_ORIGEN_NO_PERMITIDO });
      return;
    }
    return next();
  }
  if (referer) {
    const refOrigin = getOriginFromReferer(referer);
    if (refOrigin !== null && !config.corsAllowOrigin(refOrigin)) {
      res.status(403).json({ error: ERR_ORIGEN_NO_PERMITIDO });
      return;
    }
    return next();
  }
  // Sin Origin ni Referer: requests autenticadas deben enviar header custom (mitiga CSRF desde formularios HTML)
  if (req.session?.user) {
    const xRequestedWith = req.get("X-Requested-With");
    if (xRequestedWith !== "XMLHttpRequest") {
      res.status(403).json({ error: ERR_FALTA_HEADER_ORIGEN });
      return;
    }
  }
  next();
}
