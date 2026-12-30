import { z } from "zod";

/** Validación del formulario de login. */
export const loginSchema = z.object({
  usuario: z.string().min(1, "Ingresá tu usuario.").trim(),
  clave: z.string().min(1, "Ingresá tu contraseña."),
});

export type LoginForm = z.infer<typeof loginSchema>;

/** Validación para solicitar recuperación de contraseña (usuario o email). */
export const recuperarSolicitarSchema = z.object({
  usuario: z.string().trim().optional(),
  email: z.string().trim().optional(),
}).refine((data) => {
  const u = (data.usuario ?? "").trim();
  const e = (data.email ?? "").trim();
  if (u.length > 0) return true;
  if (e.length > 0) return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
  return false;
}, { message: "Indicá tu usuario o email.", path: ["usuario"] });

export type RecuperarSolicitarForm = z.infer<typeof recuperarSolicitarSchema>;

/** Validación para establecer nueva contraseña (reset con token). */
export const recuperarResetearSchema = z.object({
  claveNueva: z.string().min(8, "La contraseña debe tener al menos 8 caracteres."),
  claveConfirmar: z.string(),
}).refine((data) => data.claveNueva === data.claveConfirmar, {
  message: "Las contraseñas no coinciden.",
  path: ["claveConfirmar"],
}).refine((data) => /[0-9]/.test(data.claveNueva), {
  message: "Incluí al menos un número.",
  path: ["claveNueva"],
}).refine((data) => /[a-zA-Z]/.test(data.claveNueva), {
  message: "Incluí al menos una letra.",
  path: ["claveNueva"],
});

export type RecuperarResetearForm = z.infer<typeof recuperarResetearSchema>;
