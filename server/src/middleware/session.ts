import type { Request, Response, NextFunction } from "express";
import type { Session, SessionData } from "express-session";
import {
  ERR_NO_AUTORIZADO_INICIE_SESION,
  ERR_SIN_PERMISOS_OPERACION,
  ERR_SESION_NO_DISPONIBLE,
} from "../utils/errores.js";
import { AppError } from "../utils/AppError.js";
import { refreshUsuarioSesionDesdeBd } from "../services/authService.js";

/**
 * Usuario en sesión (tipado para express-session).
 */
export interface SessionUser {
  id: number;
  nombre: string;
  usuario: string;
  idRol: number;
  rolNombre: string;
  codigosPermiso?: string[];
}

declare module "express-session" {
  interface SessionData {
    user?: SessionUser;
  }
}

function destroySessionAsync(req: Request): Promise<void> {
  return new Promise((resolve, reject) => {
    const session = req.session;
    if (!session) {
      resolve();
      return;
    }
    session.destroy((err) => (err ? reject(err) : resolve()));
  });
}

/** Revalidar estado y permisos en cada petición protegida. */
export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const sessionUser = req.session?.user;
  if (!sessionUser) {
    res.status(401).json({ error: ERR_NO_AUTORIZADO_INICIE_SESION });
    return;
  }

  try {
    const fresh = await refreshUsuarioSesionDesdeBd(sessionUser.id);
    if (!fresh) {
      await destroySessionAsync(req);
      res.status(401).json({ error: ERR_NO_AUTORIZADO_INICIE_SESION });
      return;
    }
    req.session!.user = fresh;
  } catch (err) {
    next(err);
    return;
  }

  next();
}

/**
 * Middleware factory: exige que el usuario tenga el permiso (código de ModuloFuncion).
 * Debe usarse después de requireAuth. Responde 403 si no tiene el permiso.
 */
export function requirePermiso(codigo: string) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const codigos: string[] = req.session?.user?.codigosPermiso ?? [];
    if (codigos.includes(codigo)) {
      next();
      return;
    }
    res.status(403).json({ error: ERR_SIN_PERMISOS_OPERACION });
  };
}

/**
 * Devuelve `req.session` (no-nulo) o lanza `AppError(500)` si el middleware
 * de express-session no la inicializó (típico en `/auth/login` antes de
 * `requireAuth`, donde aun así necesitamos mutar la sesión).
 *
 * Centralizar este chequeo evita repetir `if (!req.session) throw ...`
 * en cada ruta de auth y mantiene la regla "0 ifs manuales de sesión".
 */
export function requireSessionContainer(
  req: Request,
): Session & Partial<SessionData> {
  const session = req.session;
  if (!session) {
    throw new AppError(ERR_SESION_NO_DISPONIBLE, 500);
  }
  return session;
}

/**
 * Variante "permisiva" para flujos idempotentes (ej. `/auth/logout`):
 * si no hay contenedor de sesión, devuelve `null` en vez de fallar.
 */
export function tryGetSessionContainer(
  req: Request,
): (Session & Partial<SessionData>) | null {
  return req.session ?? null;
}

/**
 * Middleware factory: exige que el usuario tenga al menos uno de los permisos.
 * Útil cuando una ruta puede ser accedida por dos códigos (ej. list_productoyeso o list_pesos_yeso).
 */
export function requirePermisoAny(codigosPermiso: readonly string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const codigos: string[] = req.session?.user?.codigosPermiso ?? [];
    const tieneAlguno = codigosPermiso.some((c) => codigos.includes(c));
    if (tieneAlguno) {
      next();
      return;
    }
    res.status(403).json({ error: ERR_SIN_PERMISOS_OPERACION });
  };
}
