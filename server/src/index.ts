import "./loadEnv.js";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";
import express from "express";
import compression from "compression";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import session from "express-session";
import rateLimit from "express-rate-limit";
import { config, apiBasePath, getMysqlSessionConfig } from "./config.js";
import { apiRouter } from "./routes/index.js";
import expressMysqlSession from "express-mysql-session";
import { errorHandler } from "./middleware/errorHandler.js";
import { csrfOriginCheck } from "./middleware/csrfOrigin.js";
import { logger } from "./lib/logger.js";
import { prisma } from "./lib/prisma.js";
import { sessionMysqlConnectionLimit } from "./lib/mysqlPool.js";
import { getSessionCookiePolicy } from "./lib/sessionCookies.js";
import { ERR_DEMASIADAS_SOLICITUDES, ERR_DEMASIADOS_INTENTOS } from "./utils/errores.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

// Detrás de IIS u otro proxy: confiar en X-Forwarded-* para IP y protocolo
app.set("trust proxy", 1);

app.use(helmet({
  referrerPolicy: { policy: "strict-origin-when-cross-origin" },
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      imgSrc: ["'self'", "data:", "blob:"],
      connectSrc: ["'self'"],
    },
  },
}));

app.use(cors({
  origin: (origin, cb) => cb(null, config.corsAllowOrigin(origin)),
  credentials: true,
}));
app.use(compression());
app.use(cookieParser(config.sessionSecret));
app.use(express.json({limit:"1mb"}));
const SESSION_MAX_AGE_MS = 24 * 60 * 60 * 1000;

const allowMemorySessionStore = process.env.ALLOW_MEMORY_SESSION_STORE === "1";

let sessionStore: session.Store | undefined;
try {
  const MySQLStore = expressMysqlSession(session);
  const mysqlConfig = getMysqlSessionConfig(config.databaseUrl);
  sessionStore = new MySQLStore({
    ...mysqlConfig,
    expiration: SESSION_MAX_AGE_MS,
    createDatabaseTable: true,
    schema: { tableName: "sessions" },
    // Pool acotado por proceso Node (default 3). Override: SESSION_MYSQL_CONNECTION_LIMIT.
    connectionLimit: sessionMysqlConnectionLimit,
    waitForConnections: true,
    queueLimit: 0,
  });
  logger.info(
    { expiration: SESSION_MAX_AGE_MS, connectionLimit: sessionMysqlConnectionLimit },
    "[session] store=MySQL table=sessions",
  );
} catch (err) {
  const msg = (err as Error).message;
  if (allowMemorySessionStore) {
    logger.warn({ error: msg }, "[session] MySQL store no disponible, usando memoria (ALLOW_MEMORY_SESSION_STORE=1)");
  } else {
    logger.error({ error: msg }, "[session] El store de sesiones MySQL es obligatorio");
    process.exit(1);
  }
}

// Cookie: con front y API en mismo origen (ej. npm run serve en :4001) path="/" y sameSite=lax.
// Si front y API están en orígenes distintos (ej. SPA en CDN), usar SESSION_CROSS_ORIGIN=1 (requiere HTTPS).
// SESSION_COOKIE_SESSION_ONLY=1: cookie de sesión (sin Max-Age) → al cerrar el navegador se pierde.
const cookiePolicy = getSessionCookiePolicy({
  crossOrigin: process.env.SESSION_CROSS_ORIGIN === "1",
});

const cookieOpts: session.SessionOptions["cookie"] = {
  path: config.sessionCookiePath,
  httpOnly: true,
  secure: cookiePolicy.sessionSecure,
  sameSite: cookiePolicy.sameSite,
};
if (!config.sessionCookieSessionOnly) {
  cookieOpts.maxAge = SESSION_MAX_AGE_MS;
}

const sessionOpts: session.SessionOptions = {
  secret: config.sessionSecret,
  name: config.sessionCookieName,
  store: sessionStore,
  resave: false,
  saveUninitialized: false,
  proxy: true,
  cookie: cookieOpts,
};

logger.info({
  cookieName: config.sessionCookieName,
  path: config.sessionCookiePath,
  sameSite: cookiePolicy.sameSite,
  secure: cookieOpts.secure,
  sessionOnly: config.sessionCookieSessionOnly,
  apiBasePath: apiBasePath || "(root)",
}, "[session] cookie config");

const sessionMw = session(sessionOpts);
app.use((req, res, next) => {
  sessionMw(req, res, (err?: unknown) => {
    if (err) logger.error({ err }, "[session-mw] ERROR en middleware de sesión");
    if (!req.session) logger.error({ path: req.originalUrl }, "[session-mw] req.session es falsy después del middleware");
    next(err);
  });
});

// Login y recuperación clave: hasta 20 intentos fallidos por IP cada 15 min (anti brute-force)
const authSensitiveLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { error: ERR_DEMASIADOS_INTENTOS },
  validate: false,
});
// Rate limiting para rutas autenticadas: 400 req/min por IP (navegación rápida + varias pestañas)
// TODO: reemplazar MemoryStore (default) por RedisStore si se escala a múltiples procesos Node.
// Con MemoryStore cada proceso tiene su propio contador, el límite no es efectivo en modo cluster.
const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 400,
  message: { error: ERR_DEMASIADAS_SOLICITUDES },
  validate: false,
  standardHeaders: true,
});

/** Monta limiters, CSRF y API en /api y opcionalmente en /WebBase/api (cuando BASE_PATH=/WebBase). */
function mountApi(base: string) {
  const prefix = base ? base + "/api" : "/api";
  app.use(prefix + "/auth/login", authSensitiveLimiter);
  app.use(prefix + "/auth/recuperar-solicitar", authSensitiveLimiter);
  app.use(prefix + "/auth/recuperar-resetear", authSensitiveLimiter);
  app.use(prefix + "/sistema", apiLimiter);
  app.use(prefix, csrfOriginCheck);
  app.use(prefix, apiRouter);
}
mountApi("");
if (apiBasePath) mountApi(apiBasePath);

// Servir el frontend (React) desde client/dist si existe (npm run serve o producción)
// Con BASE_PATH (ej. /WebBase), Vite empaqueta rutas /WebBase/assets/...;
// hace falta el mismo prefijo en static o los .js devuelven index.html y la SPA queda en blanco.
const clientDist = path.join(__dirname, "..", "..", "client", "dist");
const servingSpaFromDist = fs.existsSync(clientDist);
if (servingSpaFromDist) {
  app.use(express.static(clientDist));
  if (apiBasePath) {
    app.use(apiBasePath, express.static(clientDist));
  }
  app.get("*", (_req, res) => {
    res.sendFile(path.join(clientDist, "index.html"));
  });
}

/** Sin build del front: evita “pantalla en blanco” si abren solo la raíz del puerto de la API en desarrollo. */
if (!servingSpaFromDist && !config.isProduction) {
  app.get("/", (_req, res) => {
    const vitePort = Number(process.env.VITE_PORT) || 5190;
    const apiOrigin = `http://127.0.0.1:${config.port}`;
    res.type("html").send(
      `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>API — ${process.env.APP_NAME || "WebBase"}</title></head><body style="font-family:system-ui,sans-serif;line-height:1.5;padding:1.5rem;max-width:42rem">` +
        `<h1 style="font-size:1.25rem">Backend en marcha</h1>` +
        `<p>El puerto <strong>${config.port}</strong> es la API (Express). La interfaz React corre aparte con Vite.</p>` +
        `<p><strong>Recomendado:</strong> desde la raíz del repositorio ejecutá <code>npm run dev</code> (sube API + app y muestra las URLs).</p>` +
        `<p><strong>Solo API ya levantada:</strong> otra terminal, <code>cd client</code>, definí <code>VITE_API_TARGET=${apiOrigin}</code> y <code>npm run dev</code>; abrí <a href="http://localhost:${vitePort}">http://localhost:${vitePort}</a>.</p>` +
        `<p>Comprobación: <a href="${apiBasePath || ""}/api/health">${apiBasePath || ""}/api/health</a></p></body></html>`,
    );
  });
}

app.use(errorHandler);



const server = app.listen(config.port, async () => {
  logger.info({ port: config.port }, "Servidor escuchando");

  // Warm-up: forzar que Prisma abra conexiones al pool al arrancar.
  // Sin esto, la primera request real paga el costo de TCP handshake + auth MySQL.
  try {
    await prisma.$queryRaw`SELECT 1`;
    logger.info("[warm-up] Pool Prisma inicializado OK");
  } catch (err) {
    logger.warn({ err }, "[warm-up] No se pudo calentar el pool Prisma (no crítico)");
  }

  if (!config.isProduction) {
    const apiOrigin = `http://127.0.0.1:${config.port}`;
    if (servingSpaFromDist) {
      logger.info(
        { url: `${apiOrigin}${apiBasePath || ""}/` },
        "Sirviendo también la SPA desde client/dist en este puerto (abrí la URL en el navegador).",
      );
    } else {
      const vitePort = Number(process.env.VITE_PORT) || 5190;
      logger.info(
        {
          api: `${apiOrigin}/api`,
          interfaz: `http://localhost:${vitePort}`,
          nota:
            "Este proceso es solo la API. Abrí «interfaz» con el front en dev (cd client && npm run dev) y VITE_API_TARGET=" +
            apiOrigin +
            ", o ejecutá npm run dev desde la raíz del repositorio para levantar API + Vite juntos.",
        },
        "Desarrollo sin client/dist",
      );
    }
  }
  // Limpieza de tokens de recuperación expirados o usados (evita acumulación en BD)
  try {
    const deleted = await prisma.recuperacionClave.deleteMany({
      where: { OR: [{ usado: true }, { expiraEn: { lt: new Date() } }] },
    });
    if (deleted.count > 0) logger.info({ count: deleted.count }, "[recuperacion-clave] tokens eliminados");
  } catch (err) {
    logger.warn({ err }, "[recuperacion-clave] error al limpiar tokens (no crítico)");
  }
});

async function shutdown(signal: string) {
  logger.info({ signal }, "Cerrando servidor...");
  server.close(async () => {
    try {
      if (sessionStore && "close" in sessionStore && typeof (sessionStore as { close?: () => void }).close === "function") {
        (sessionStore as { close: () => void }).close();
        logger.info("Session store cerrado.");
      }
      await prisma.$disconnect();
      logger.info("Conexión a BD cerrada.");
      process.exit(0);
    } catch (err) {
      logger.error({ err }, "Error durante shutdown");
      process.exit(1);
    }
  });
  setTimeout(() => process.exit(1), 10000);
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

// Red de seguridad: ante un error no capturado (ej. promesa de BD rechazada sin await
// durante un microcorte de red/VPN) registramos y seguimos vivos en lugar de que Node
// mate el proceso y deje un 502 hasta reiniciar PM2. El errorHandler por request sigue
// siendo la vía normal; esto solo cubre fugas fuera del ciclo request/response.
process.on("unhandledRejection", (reason) => {
  logger.error({ err: reason }, "[process] unhandledRejection (proceso sigue activo)");
});
process.on("uncaughtException", (err) => {
  logger.fatal({ err }, "[process] uncaughtException (cerrando proceso)");
  process.exit(1);
});

server.on("error", (err: NodeJS.ErrnoException) => {
  if (err.code === "EADDRINUSE") {
    logger.fatal({ port: config.port }, `Puerto ${config.port} ya está en uso. Cerrá la otra terminal donde corre "npm run dev" o usá otro puerto.`);
  } else {
    logger.fatal({ err }, "Error fatal del servidor");
  }
  process.exit(1);
});
