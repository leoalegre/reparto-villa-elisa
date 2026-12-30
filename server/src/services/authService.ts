import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma.js";
import { ValidationError } from "../utils/AppError.js";
import * as E from "../utils/errores.js";

const SALT_ROUNDS = 12;
const HIBP_RANGE_URL = "https://api.pwnedpasswords.com/range/";
const HIBP_TIMEOUT_MS = 5000;

/**
 * Comprueba si la contraseña aparece en filtraciones conocidas (Have I Been Pwned).
 * Usa k-anonymity: solo se envía el prefijo del hash, no la contraseña.
 * @returns true si la contraseña está comprometida (apareció en una filtración).
 */
async function claveEnFiltracion(clave: string): Promise<boolean> {
  const hash = crypto.createHash("sha1").update(clave, "utf8").digest("hex").toUpperCase();
  const prefix = hash.slice(0, 5);
  const suffix = hash.slice(5);
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), HIBP_TIMEOUT_MS);
  try {
    const res = await fetch(`${HIBP_RANGE_URL}${prefix}`, {
      headers: { "User-Agent": "WebBase-Server" },
      signal: controller.signal,
    });
    if (!res.ok) return false;
    const text = await res.text();
    const lines = text.split(/\r?\n/);
    return lines.some((line) => {
      const part = line.split(":")[0]?.trim();
      return part === suffix;
    });
  } catch {
    return false;
  } finally {
    clearTimeout(timeoutId);
  }
}

export interface UsuarioSesion {
  id: number;
  nombre: string;
  usuario: string;
  idRol: number;
  rolNombre: string;
  /** Códigos de funciones (ModuloFuncion.codigo) asignadas al rol del usuario */
  codigosPermiso: string[];
}

/**
 * Valida credenciales y devuelve el usuario sin la clave.
 * La clave nunca se expone ni se devuelve en respuestas.
 */
export async function validarCredenciales(
  usuario: string,
  clave: string
): Promise<UsuarioSesion | null> {
  const user = await prisma.usuario.findFirst({
    where: { usuario: usuario.trim() },
    include: { rol: true, estado: true },
  });

  if (!user) return null;
  if (user.estado.nombre.toUpperCase() !== "ACTIVO") return null;

  const stored = user.clave ?? "";
  if (!/^\$2[aby]\$\d{2}\$/.test(stored)) return null;
  const ok = await bcrypt.compare(clave, stored);
  if (!ok) return null;

  const codigosPermiso = await getCodigosPermisoPorRol(user.idRol);

  return {
    id: user.id,
    nombre: user.nombre,
    usuario: user.usuario,
    idRol: user.idRol,
    rolNombre: user.rol.nombre,
    codigosPermiso,
  };
}

/**
 * Devuelve los códigos (ModuloFuncion.codigo) de las funciones asignadas al rol.
 * Normaliza a minúsculas y sin espacios para que coincidan con el frontend aunque en BD estén con otra casing.
 */
export async function getCodigosPermisoPorRol(idRol: number): Promise<string[]> {
  const rf = await prisma.rolFuncion.findMany({
    where: { idRol },
    select: { funcion: { select: { codigo: true } } },
  });
  return rf
    .map((r) => (r.funcion?.codigo ?? "").trim().toLowerCase())
    .filter((c) => c.length > 0);
}

/** Relee nombre, rol y permisos desde BD (p. ej. tras editar el propio usuario). */
export async function refreshUsuarioSesionDesdeBd(idUsuario: number): Promise<UsuarioSesion | null> {
  const user = await prisma.usuario.findUnique({
    where: { id: idUsuario },
    include: { rol: true, estado: true },
  });
  if (!user || user.estado.nombre.toUpperCase() !== "ACTIVO") return null;

  const codigosPermiso = await getCodigosPermisoPorRol(user.idRol);
  return {
    id: user.id,
    nombre: user.nombre,
    usuario: user.usuario,
    idRol: user.idRol,
    rolNombre: user.rol.nombre,
    codigosPermiso,
  };
}

/**
 * Hashea una clave para guardar en BD (registro o cambio de contraseña).
 * Async para no bloquear el event loop (~280ms con SALT_ROUNDS=12).
 */
export async function hashClave(clave: string): Promise<string> {
  return bcrypt.hash(clave, SALT_ROUNDS);
}

/**
 * Valida que la clave no esté en filtraciones conocidas. Lanza si está comprometida.
 * Debe llamarse antes de hashClave al crear o actualizar usuario.
 */
export async function validarClaveNoComprometida(clave: string): Promise<void> {
  const pwned = await claveEnFiltracion(clave);
  if (pwned) throw new ValidationError(E.ERR_CLAVE_COMPROMETIDA);
}
