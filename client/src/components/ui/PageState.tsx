/**
 * Estado consistente para listados: loading, error, empty, content.
 * Una sola fuente de verdad para cómo se muestran estos estados en la app.
 */

import type { ReactNode } from "react";

export type PageStateStatus = "loading" | "error" | "empty" | "content";

export interface PageStateProps {
  /** loading = muestra spinner; error = muestra mensaje; empty = sin registros; content = renderiza children */
  status: PageStateStatus;
  /** Mensaje cuando status === "error" */
  errorMessage?: string;
  /** Mensaje cuando status === "empty" (default: "No hay registros.") */
  emptyMessage?: string;
  /** Mensaje cuando status === "loading" (default: "Cargando...") */
  loadingMessage?: string;
  /** Si status === "content", se renderiza esto */
  children: ReactNode;
}

export function PageState({
  status,
  errorMessage = "Error al cargar los datos.",
  emptyMessage = "No hay registros.",
  loadingMessage = "Cargando...",
  children,
}: PageStateProps) {
  if (status === "loading") {
    return <div className="state-loading" role="status" aria-live="polite">{loadingMessage}</div>;
  }
  if (status === "error") {
    return <div className="state-error" role="alert">{errorMessage}</div>;
  }
  if (status === "empty") {
    return <div className="state-empty">{emptyMessage}</div>;
  }
  return <>{children}</>;
}

/**
 * Deriva el status a usar para PageState a partir de loading, error y cantidad de ítems.
 */
export function deriveListStatus(
  loading: boolean,
  error: string | null,
  itemCount: number
): PageStateStatus {
  if (loading) return "loading";
  if (error && error.trim()) return "error";
  if (itemCount === 0) return "empty";
  return "content";
}
