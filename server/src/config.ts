/**
 * Configuración desde variables de entorno.
 * Validación básica para evitar arrancar con valores faltantes.
 */

function requireEnv(name: string): string {
  const value = process.env[name];
  if (value === undefined || value === "") {
    throw new Error(`Variable de entorno requerida: ${name}`);
  }
  return value;
}

const MIN_SESSION_SECRET_LENGTH = 32;

function requireSessionSecret(): string {
  const value = requireEnv("SESSION_SECRET");
  if (value.length < MIN_SESSION_SECRET_LENGTH) {
    throw new Error(
      `SESSION_SECRET debe tener al menos ${MIN_SESSION_SECRET_LENGTH} caracteres por seguridad. Actual: ${value.length}.`
    );
  }
  return value;
}

/** Path base bajo el que está la API (ej. /WebBase). Si la app se abre en https://dominio.com/WebBase/, y el proxy reenvía a Node SIN quitar el prefijo, Node recibe /WebBase/api/... y hay que montar la API en ese path. Definir BASE_PATH=/WebBase en .env en ese caso. */
export const apiBasePath = (process.env.BASE_PATH || "").replace(/\/$/, "") || "";

/** Opciones para MySQL a partir de DATABASE_URL (mysql://user:pass@host:port/db). Para express-mysql-session. */
export function getMysqlSessionConfig(databaseUrl: string): { host: string; port: number; user: string; password: string; database: string } {
  const u = new URL(databaseUrl);
  if (!/^mysql/.test(u.protocol)) {
    throw new Error("SESSION_STORE: DATABASE_URL debe ser mysql://... para usar almacenamiento de sesiones en MySQL.");
  }
  return {
    host: u.hostname,
    port: u.port ? Number(u.port) : 3306,
    user: decodeURIComponent(u.username),
    password: decodeURIComponent(u.password),
    database: u.pathname.replace(/^\/+/, "") || "sistema_base",
  };
}

const isProduction = process.env.NODE_ENV === "production";

if (isProduction && !process.env.CORS_ORIGIN?.trim()) {
  throw new Error(
    "En producción NODE_ENV=production es obligatorio definir CORS_ORIGIN con la URL exacta del frontend (ej. https://tudominio.com)."
  );
}

export const config = {
  port: Number(process.env.PORT) || 4020,
  databaseUrl: requireEnv("DATABASE_URL"),
  sessionSecret: requireSessionSecret(),
  corsOrigin: process.env.CORS_ORIGIN || "http://localhost:5190",
  /** Siempre "auto": express-session pone Secure solo si detecta HTTPS. Funciona tanto en dev (HTTP) como detrás de IIS/nginx (HTTPS→HTTP a Node). SECURE_COOKIE del .env se ignora a propósito para evitar bloqueos de cookie. */
  secureCookie: "auto" as const,
  /** Path de la cookie: "/" cuando no hay BASE_PATH, para que se envíe en todas las peticiones al mismo host. */
  sessionCookiePath: process.env.SESSION_COOKIE_PATH || apiBasePath || "/",
  /** Nombre de la cookie de sesión (mismo valor para Set-Cookie y clearCookie). */
  sessionCookieName: process.env.SESSION_COOKIE_NAME || "webbase.sid",
  /** Si "1", la cookie no tiene Max-Age: al cerrar el navegador se pierde y el usuario queda deslogueado. Las filas en MySQL siguen expirando por expiration del store. */
  sessionCookieSessionOnly: process.env.SESSION_COOKIE_SESSION_ONLY === "1",
  /** Para CORS: producción exige CORS_ORIGIN explícito (fail-closed). Desarrollo acepta localhost.
   * CORS_ORIGIN puede ser una URL o varias separadas por coma (ej. https://dominio.com,https://www.dominio.com). */
  corsAllowOrigin(origin: string | undefined): boolean {
    const explicit = process.env.CORS_ORIGIN?.trim();
    if (explicit) {
      const allowed = explicit.split(",").map((o) => o.trim()).filter(Boolean);
      if (origin && allowed.includes(origin)) return true;
      if (allowed.length > 0) return false;
    }
    if (isProduction) return false;
    return !origin || /^http:\/\/localhost(:\d+)?$/.test(origin) || /^http:\/\/127\.0\.0\.1(:\d+)?$/.test(origin);
  },
  /** En producción, NODE_ENV debe ser "production". Si no está definido, se asume development. */
  get isProduction(): boolean {
    return process.env.NODE_ENV === "production";
  },
} as const;
