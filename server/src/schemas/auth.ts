import { z } from "zod";

export const loginSchema = z.object({
  usuario: z.string().trim().min(1, "Usuario requerido.").max(100),
  clave: z.string().min(1, "Clave requerida."),
});

export type LoginInput = z.infer<typeof loginSchema>;

const claveFuerte = z
  .string()
  .refine(s=>Buffer.byteLength(s)<=72,"Máximo 72 bytes.")
  .min(8, "La contraseña debe tener al menos 8 caracteres.")
  .refine((s) => /[0-9]/.test(s), "Incluí al menos un número.")
  .refine((s) => /[a-zA-Z]/.test(s), "Incluí al menos una letra.");

export const recuperarSolicitarSchema = z
  .object({
    usuario: z.string().trim().max(100).optional(),
    email: z.string().trim().email("Email inválido.").max(150).optional(),
  })
  .refine((d) => (d.usuario?.trim()?.length ?? 0) > 0 || (d.email?.trim()?.length ?? 0) > 0, {
    message: "Indicá usuario o email.",
  });

export type RecuperarSolicitarInput = z.infer<typeof recuperarSolicitarSchema>;

export const recuperarResetearSchema = z.object({
  token: z.string().trim().min(1, "Token requerido.").max(64),
  claveNueva: claveFuerte,
});

export type RecuperarResetearInput = z.infer<typeof recuperarResetearSchema>;
