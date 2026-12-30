/**
 * Hook de feature Auth. Encapsula llamadas a api de autenticación para que las pages no importen api.
 */
import { useMemo } from "react";
import { api } from "../../api/client";

export function useAuth() {
  return useMemo(() => ({
    login: (usuario: string, clave: string) => api.auth.login(usuario, clave),
    logout: () => api.auth.logout(),
    me: () => api.auth.me(),
    recuperarSolicitar: (data: { usuario?: string; email?: string }) => api.auth.recuperarSolicitar(data),
    recuperarResetear: (token: string, claveNueva: string) => api.auth.recuperarResetear(token, claveNueva),
  }), []);
}
