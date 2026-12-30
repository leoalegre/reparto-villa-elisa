import { ValidationError } from "../utils/AppError.js";
import { ERR_TOKEN_INVALIDO_EXPIRADO } from "../utils/errores.js";
import crypto from "node:crypto";
import { prisma } from "../lib/prisma.js";

const TOKEN_BYTES = 32;
const EXPIRA_HORAS = 1;

/** Hashea el token para almacenar (si la BD se filtra, el hash no es utilizable). */
function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token.trim()).digest("hex");
}

/**
 * Busca un usuario activo por usuario (login) o email.
 */
export async function buscarUsuarioActivoPorUsuarioOEmail(
  usuario?: string,
  email?: string,
): Promise<{ id: number; usuario: string; email: string | null } | null> {
  if (!usuario?.trim() && !email?.trim()) return null;

  const user = await prisma.usuario.findFirst({
    where: {
      OR: [
        ...(usuario?.trim() ? [{ usuario: usuario.trim() }] : []),
        ...(email?.trim() ? [{ email: email.trim() }] : []),
      ],
      estado: { nombre: "ACTIVO" },
    },
    select: { id: true, usuario: true, email: true },
  });
  return user;
}

/**
 * Crea un token de recuperacion para el usuario.
 * @returns token o null si no se pudo crear
 */
export async function crearTokenRecuperacion(
  idUsuario: number,
): Promise<string | null> {
  const token = crypto.randomBytes(TOKEN_BYTES).toString("hex");
  const tokenHash = hashToken(token);
  const expiraEn = new Date();
  expiraEn.setHours(expiraEn.getHours() + EXPIRA_HORAS);

  await prisma.recuperacionClave.create({
    data: { token: tokenHash, idUsuario, expiraEn, usado: false },
  });
  return token;
}

/**
 * Valida el token: existe, no expirado, no usado.
 * @returns idUsuario si valido, null si no
 */
export async function validarTokenRecuperacion(
  token: string,
): Promise<number | null> {
  const tokenHash = hashToken(token);
  const row = await prisma.recuperacionClave.findUnique({
    where: { token: tokenHash },
  });
  if (!row || row.usado || row.expiraEn <= new Date()) return null;
  return row.idUsuario;
}

/**
 * Ejecuta el reset de clave y la invalidacion de tokens pendientes en una sola transaccion.
 */
export async function consumirRecuperacionClave(
  idUsuario: number,
  claveHash: string,
  token: string,
): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const claimed = await tx.recuperacionClave.updateMany({
      where: {
        idUsuario,
        token: hashToken(token),
        usado: false,
        expiraEn: { gt: new Date() },
        usuario: { estado: { nombre: "Activo" } },
      },
      data: { usado: true },
    });
    if (claimed.count !== 1)
      throw new ValidationError(ERR_TOKEN_INVALIDO_EXPIRADO);
    await tx.usuario.update({
      where: { id: idUsuario },
      data: { clave: claveHash },
    });
    await tx.recuperacionClave.updateMany({
      where: { idUsuario, usado: false },
      data: { usado: true },
    });
  });
}
