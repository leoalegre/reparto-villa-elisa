import { createContext, useContext } from "react";
import type { User } from "../api/client";

export type SessionContextValue = {
  user: User;
  refreshSession: () => Promise<void>;
};

const SessionContext = createContext<SessionContextValue | null>(null);

/** Provee usuario en sesión y `refreshSession` (permisos + alcance operativo en caché). */
export const UserProvider = SessionContext.Provider;

export function useSession(): SessionContextValue {
  const ctx = useContext(SessionContext);
  if (!ctx) {
    throw new Error("useSession debe usarse dentro de rutas protegidas (UserProvider).");
  }
  return ctx;
}

export function useUser(): User | null {
  return useContext(SessionContext)?.user ?? null;
}

/** Vuelve a cargar `/auth/me` e invalida catálogos con alcance por usuario. */
export function useRefreshSession(): () => Promise<void> {
  return useSession().refreshSession;
}
