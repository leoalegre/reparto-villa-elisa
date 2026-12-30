/**
 * Tabla de datos genérica: columnas configurables, orden opcional, paginación externa,
 * columna de acciones. Usa las clases existentes (data-table, data-table-wrap, etc.).
 * Con renderCard, alterna tabla y tarjetas sin duplicar los controles.
 */

import { useSyncExternalStore, type ReactNode } from "react";
import type { UsePaginationResult } from "../../lib/hooks/usePagination";
import { Pagination } from "../Pagination";
import { SortIcon } from "../Icons";

export interface DataTableColumn<T> {
  key: string;
  label: ReactNode;
  /** Texto para `data-label` en móvil cuando `label` no es string. */
  dataLabel?: string;
  /** Si no se pasa, se usa row[key]. Para personalizar celda. */
  render?: (row: T) => ReactNode;
  /** Clase opcional para la celda (ej. col-numero) */
  className?: string;
  /** Si la columna es ordenable, clave para el sort */
  sortKey?: string;
}

function subscribe(fn: () => void) {
  const media = window.matchMedia?.("(max-width: 850px)");
  media?.addEventListener("change", fn);
  return () => media?.removeEventListener("change", fn);
}
export const useCompact = () =>
  useSyncExternalStore(
    subscribe,
    () => window.matchMedia?.("(max-width: 850px)")?.matches ?? false,
    () => false,
  );
export interface DataTableProps<T> {
  renderCard?: (row: T) => ReactNode;
  columns: DataTableColumn<T>[];
  data: T[];
  /** Clave única por fila (ej. id) */
  rowKey: keyof T | ((row: T) => string | number);
  /** Paginación (si no se pasa, se muestra toda la data) */
  pagination?: UsePaginationResult<unknown>;
  /** Si hay orden, se llama con la key de la columna al hacer click en el header */
  onSort?: (key: string) => void;
  /** Dirección actual del orden por columna (para mostrar ícono) */
  getSortDir?: (key: string) => "asc" | "desc" | null;
  /** Columna de acciones: renderizar botones por fila */
  renderActions?: (row: T) => ReactNode;
  /** Clase CSS opcional por fila (ej. resaltar filas totales). */
  getRowClassName?: (row: T) => string | undefined;
  /** Clase adicional para el wrapper de la tabla */
  className?: string;
  /** Paginación arriba (default) o abajo de la tabla (útil en modales con poco alto) */
  paginationPlacement?: "top" | "bottom";
  /** Si false, no se renderiza la barra de paginación; `pagination` sigue aplicando el slice de filas. */
  showPaginationBar?: boolean;
  /** Barra de totales (ej. sumatorias de columnas del filtro completo). */
  summaryBar?: ReactNode;
  /** `below-pagination`: debajo del paginador y encima de la tabla (default con paginación arriba). */
  summaryPlacement?: "top" | "below-pagination" | "bottom";
}

function defaultGetRowKey<T>(
  row: T,
  key: keyof T | ((row: T) => string | number),
): string | number {
  return typeof key === "function" ? key(row) : (row[key] as string | number);
}

export function DataTable<T>({
  columns,
  data,
  rowKey,
  pagination,
  onSort,
  getSortDir,
  renderActions,
  renderCard,
  getRowClassName,
  className = "",
  paginationPlacement = "top",
  showPaginationBar = true,
  summaryBar,
  summaryPlacement = "below-pagination",
}: DataTableProps<T>) {
  const compact = useCompact();
  const rows = pagination ? (pagination.paginated as T[]) : data;

  const paginationEl =
    pagination && pagination.totalItems > 0 ? (
      <div className="pagination-block">
        <Pagination pag={pagination} />
      </div>
    ) : null;

  const tableEl =
    compact && renderCard ? (
      <div className="postal-cards">
        {rows.map((r) => (
          <article
            className="postal-card"
            key={String(defaultGetRowKey(r, rowKey))}
          >
            {renderCard(r)}
          </article>
        ))}
      </div>
    ) : (
      <div className="data-table-wrap">
        <div className="data-table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                {columns.map((col) =>
                  (() => {
                    const sortKey = col.sortKey;
                    const isSortable = Boolean(onSort && sortKey != null);
                    const sortDir =
                      isSortable && sortKey
                        ? (getSortDir?.(sortKey) ?? null)
                        : null;
                    const handleSort =
                      isSortable && sortKey && onSort
                        ? () => onSort(sortKey)
                        : undefined;
                    return (
                      <th
                        key={col.key}
                        className={
                          [col.className, isSortable ? "sortable-th" : ""]
                            .filter(Boolean)
                            .join(" ") || undefined
                        }
                        onClick={handleSort}
                        tabIndex={isSortable ? 0 : undefined}
                        aria-sort={
                          isSortable
                            ? sortDir === "asc"
                              ? "ascending"
                              : sortDir === "desc"
                                ? "descending"
                                : "none"
                            : undefined
                        }
                        onKeyDown={(e) => {
                          if (
                            handleSort &&
                            (e.key === "Enter" || e.key === " ")
                          ) {
                            e.preventDefault();
                            handleSort();
                          }
                        }}
                      >
                        <span className="sort-header-content">
                          {col.label}
                          {isSortable ? <SortIcon dir={sortDir} /> : null}
                        </span>
                      </th>
                    );
                  })(),
                )}
                {renderActions && (
                  <th className="col-actions">
                    <span className="sort-header-content">Acciones</span>
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr
                  key={String(defaultGetRowKey(row, rowKey))}
                  className={getRowClassName?.(row)}
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={col.className}
                      title={
                        typeof (row as Record<string, unknown>)[col.key] ===
                        "string"
                          ? String((row as Record<string, unknown>)[col.key])
                          : undefined
                      }
                      data-label={
                        col.dataLabel ??
                        (typeof col.label === "string" ? col.label : undefined)
                      }
                    >
                      {col.render
                        ? col.render(row)
                        : String(
                            (row as Record<string, unknown>)[col.key] ?? "—",
                          )}
                    </td>
                  ))}
                  {renderActions && (
                    <td className="col-actions-center" data-label="Acciones">
                      <div className="table-actions">{renderActions(row)}</div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );

  const summaryEl = summaryBar ? (
    <div className="summaries-block">{summaryBar}</div>
  ) : null;

  return (
    <div className={`table-section ${className}`.trim()}>
      {summaryBar && summaryPlacement === "top" ? summaryEl : null}
      {showPaginationBar && paginationPlacement === "top" ? paginationEl : null}
      {summaryBar && summaryPlacement === "below-pagination" ? summaryEl : null}
      {tableEl}
      {showPaginationBar && paginationPlacement === "bottom"
        ? paginationEl
        : null}
      {summaryBar && summaryPlacement === "bottom" ? summaryEl : null}
    </div>
  );
}
