import type { User } from "./types";
import { request } from "./core";

export const authApi = {
  login: (usuario: string, clave: string) =>
    request<{ user: User }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ usuario, clave }),
    }),
  logout: () =>
    request<{ ok: boolean }>("/auth/logout", { method: "POST" }),
  me: () =>
    request<{ user: User }>("/auth/me"),
  recuperarSolicitar: (data: { usuario?: string; email?: string }) =>
    request<{ ok: boolean; mensaje: string; link?: string }>("/auth/recuperar-solicitar", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  recuperarResetear: (token: string, claveNueva: string) =>
    request<{ ok: boolean; mensaje: string }>("/auth/recuperar-resetear", {
      method: "POST",
      body: JSON.stringify({ token, claveNueva }),
    }),
};