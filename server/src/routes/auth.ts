import { Router, Request, Response } from "express";
import {
  validarCredenciales,
  hashClave,
  validarClaveNoComprometida,
  getCodigosPermisoPorRol,
} from "../services/authService.js";
import * as recuperacionSvc from "../services/recuperacionClaveService.js";

import { config } from "../config.js";
import { logger } from "../lib/logger.js";
import { logAudit } from "../lib/auditLog.js";
import { getSessionCookiePolicy } from "../lib/sessionCookies.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { validateBody } from "../middleware/validate.js";
import { requireAuth, requireSessionContainer, tryGetSessionContainer } from "../middleware/session.js";
import {
  loginSchema,
  recuperarSolicitarSchema,
  recuperarResetearSchema,
  type LoginInput,
  type RecuperarSolicitarInput,
  type RecuperarResetearInput,
} from "../schemas/auth.js";
import {
  ERR_USUARIO_CLAVE_INCORRECTOS,
  ERR_INICIAR_SESION,
  ERR_CERRAR_SESION,
  ERR_NO_SESION_ACTIVA,
  ERR_CLAVE_COMPROMETIDA,
  ERR_TOKEN_INVALIDO_EXPIRADO,
  ERR_ERROR_ACTUALIZAR_CLAVE,
} from "../utils/errores.js";
import { sendEmail } from "../lib/email.js";
import { AppError, UnauthorizedError, ValidationError } from "../utils/AppError.js";

export const authRouter = Router();

authRouter.post(
  "/login",
  validateBody(loginSchema),
  asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { usuario, clave } = req.body as LoginInput;
    logger.debug({ usuario }, "[login] intento");

    let user;
    try {
      user = await validarCredenciales(usuario, clave);
    } catch (dbErr) {
      logger.error({ err: dbErr }, "[login] ERROR en validarCredenciales");
      throw new AppError(ERR_INICIAR_SESION, 500);
    }

    if (!user) {
      logger.debug({ usuario }, "[login] credenciales inválidas");
      logAudit("login.failed", undefined, undefined, { usuario: usuario.trim() });
      throw new UnauthorizedError(ERR_USUARIO_CLAVE_INCORRECTOS);
    }

    // Tras `regenerate()`, express-session reemplaza `req.session` por un objeto nuevo.
    // No reutilizar la referencia capturada antes: si no, `user` y `save()` aplican a la sesión vieja
    // y el id en cookie apunta a un registro en MySQL vacío → /me sin usuario.
    const sessionBefore = requireSessionContainer(req);

    try {
      await new Promise<void>((resolve, reject) => {
        sessionBefore.regenerate((errReg) => (errReg ? reject(errReg) : resolve()));
      });
      logger.debug({ usuario, secure: req.secure }, "[login] sesión regenerada");

      const session = requireSessionContainer(req);
      session.user = user;
      await new Promise<void>((resolve, reject) => {
        session.save((err) => (err ? reject(err) : resolve()));
      });
    } catch (sessErr) {
      logger.error({ err: sessErr }, "[login] error al regenerar o guardar sesión");
      throw new AppError(ERR_INICIAR_SESION, 500);
    }

    // No usar res.cookie() con el sessionID en bruto: express-session firma el valor como `s:<id>.<sig>`.
    // Sobrescribir la cookie con el ID sin firmar deja al cliente con una cookie que getcookie() no
    // interpreta como sesión válida → /me ve sesión vacía aunque haya cookie en el header.
    logger.debug({ path: config.sessionCookiePath }, "[login] sesión guardada OK (Set-Cookie lo emite express-session al cerrar la respuesta)");
    logAudit("login", user.id, undefined, { usuario: user.usuario });
    res.json({
      user: {
        id: user.id,
        nombre: user.nombre,
        usuario: user.usuario,
        rolNombre: user.rolNombre,
        codigosPermiso: user.codigosPermiso ?? [],
      },
    });
  }),
);

authRouter.post(
  "/logout",
  asyncHandler(async (req: Request, res: Response): Promise<void> => {
    // Logout idempotente: si el contenedor de sesión no existe, respondemos ok
    // sin error (evita ruido en clientes que pierden la cookie a mitad de sesión).
    const session = tryGetSessionContainer(req);
    if (!session) {
      res.json({ ok: true });
      return;
    }
    const userId = session.user?.id;
    logAudit("logout", userId);
    await new Promise<void>((resolve, reject) => {
      session.destroy((err) => {
        if (err) {
          logger.error({ err }, "[logout] error al destruir sesión");
          reject(new AppError(ERR_CERRAR_SESION, 500));
          return;
        }
        resolve();
      });
    });
    const cookiePolicy = getSessionCookiePolicy({
      crossOrigin: process.env.SESSION_CROSS_ORIGIN === "1",
      isSecureRequest: req.secure,
    });
    res.clearCookie(config.sessionCookieName, {
      path: config.sessionCookiePath,
      httpOnly: true,
      sameSite: cookiePolicy.sameSite,
      secure: cookiePolicy.responseSecure,
    });
    res.json({ ok: true });
  }),
);

authRouter.get(
  "/me",requireAuth,
  asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const snapshot=req.session.user!;
    res.json({
      user: {
        id: snapshot.id,
        nombre: snapshot.nombre,
        usuario: snapshot.usuario,
        rolNombre: snapshot.rolNombre,
        codigosPermiso: snapshot.codigosPermiso ?? [],
      },
    });
  }),
);

authRouter.post(
  "/recuperar-solicitar",
  validateBody(recuperarSolicitarSchema),
  asyncHandler(async (req: Request, res: Response): Promise<void> => {
    try {
      const { usuario, email } = req.body as RecuperarSolicitarInput;
      const user = await recuperacionSvc.buscarUsuarioActivoPorUsuarioOEmail(usuario, email);

      if (user) {
        const token = await recuperacionSvc.crearTokenRecuperacion(user.id);
        if (token) {
          const frontUrl = process.env.FRONT_URL ?? config.corsOrigin ?? "http://localhost:5190";
          const link = `${frontUrl}/recuperar-clave?token=${token}`;
          let canal: "dev_log" | "email" | "sin_email";
          if (!config.isProduction && !process.env.SMTP_HOST) {
            logger.info({ idUsuario: user.id, link }, "[recuperar-solicitar] token generado (dev, ver logs)");
            canal = "dev_log";
          } else if (user.email?.trim() && process.env.SMTP_HOST) {
            const sent=await sendEmail({
              to: user.email.trim(),
              subject: (process.env.APP_NAME || "WebBase") + " - Recuperar contraseña",
              text: `Hola,\n\nSolicitaste recuperar tu contraseña. Hacé clic en el siguiente link (válido 1 hora):\n\n${link}\n\nSi no solicitaste esto, ignorá este correo.\n\n— ${process.env.APP_NAME || "WebBase"}`,
            });
            canal = sent?"email":"sin_email";
          } else {
            if (!user.email?.trim()) {
              logger.warn({ idUsuario: user.id }, "[recuperar-solicitar] usuario sin email cargado, no se envía link");
            }
            canal = "sin_email";
          }
          logAudit("usuario.recuperar_solicitar", user.id, undefined, { canal });
        }
      } else {
        logAudit("usuario.recuperar_solicitar", undefined, undefined, {
          canal: "sin_match",
          usuario: usuario?.trim() || null,
          email: email?.trim() || null,
        });
      }
      res.json({ ok: true, mensaje: "Si el usuario existe y está activo, recibirá un correo con instrucciones." });
    } catch (e) {
      logger.error({ err: e }, "[recuperar-solicitar] error");
      res.json({ ok: true, mensaje: "Si el usuario existe y está activo, recibirá un correo con instrucciones." });
    }
  }),
);

authRouter.post(
  "/recuperar-resetear",
  validateBody(recuperarResetearSchema),
  asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { token, claveNueva } = req.body as RecuperarResetearInput;
    try {
      const idUsuario = await recuperacionSvc.validarTokenRecuperacion(token);
      if (!idUsuario) {
        logAudit("usuario.clave_reset.failed", undefined, undefined, { motivo: "token_invalido" });
        throw new ValidationError(ERR_TOKEN_INVALIDO_EXPIRADO);
      }
      await validarClaveNoComprometida(claveNueva);
      const hash = await hashClave(claveNueva);
      await recuperacionSvc.consumirRecuperacionClave(idUsuario, hash, token);
      logAudit("usuario.clave_reset", idUsuario, undefined, { via: "recuperacion" });
      res.json({ ok: true, mensaje: "Contraseña actualizada. Ya podés iniciar sesión." });
    } catch (e) {
      if (e instanceof ValidationError) {
        if (e.message === ERR_CLAVE_COMPROMETIDA) {
          logAudit("usuario.clave_reset.failed", undefined, undefined, { motivo: "clave_comprometida" });
        }
        if (e.message === ERR_TOKEN_INVALIDO_EXPIRADO) throw e;
        throw new ValidationError(ERR_CLAVE_COMPROMETIDA);
      }
      if (e && typeof e === "object" && "code" in e && e.code === "P2025") {
        throw new ValidationError(ERR_TOKEN_INVALIDO_EXPIRADO);
      }
      logger.error({ err: e }, "[recuperar-resetear] error");
      throw new ValidationError(ERR_ERROR_ACTUALIZAR_CLAVE);
    }
  }),
);

authRouter.get(
  "/permisos",
  requireAuth,
  asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const user = req.session?.user;
    if (!user) {
      throw new UnauthorizedError(ERR_NO_SESION_ACTIVA);
    }
    let codigosPermiso: string[] = [];
    try {
      codigosPermiso = await getCodigosPermisoPorRol(user.idRol);
    } catch (e) {
      logger.warn({ err: e, idRol: user.idRol }, "[/permisos] error al cargar permisos");
    }
    res.json({
      idRol: user.idRol,
      codigosPermiso,
    });
  }),
);
