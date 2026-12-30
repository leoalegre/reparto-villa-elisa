/**
 * Componente unificado para estados de carga.
 * Usado como fallback de Suspense y en bloques de página.
 * Mantiene consistencia visual con state-loading.
 */

export interface LoadingProps {
  /** Mensaje opcional (default: "Cargando...") */
  message?: string;
  /** Si true, centra en viewport (para Suspense fallback) */
  centered?: boolean;
}

export function Loading({ message = "Cargando...", centered = false }: LoadingProps) {
  const content = (
    <div className="state-loading" role="status" aria-live="polite">
      {message}
    </div>
  );

  if (centered) {
    return (
      <div className="centeredState centeredState--flex app-route-fill">
        {content}
      </div>
    );
  }

  return content;
}
