import type { ReactNode } from "react";

export type PageHeaderProps = {
  title: ReactNode;
  /** Botones u otras acciones alineadas a la derecha. Si se omite, se reserva el mismo ancho que con toolbar. */
  actions?: ReactNode;
  className?: string;
};

/**
 * Cabecera de listado/ficha: título a la izquierda y slot de acciones a la derecha.
 * Siempre incluye `.toolbar` (vacío si no hay acciones) para mantener el mismo ancho que las pantallas con botones.
 */
export function PageHeader({ title, actions, className = "" }: PageHeaderProps) {
  return (
    <div className={`page-header ${className}`.trim()}>
      <h1 className="page-title">{title}</h1>
      <div className="toolbar">{actions ?? null}</div>
    </div>
  );
}
