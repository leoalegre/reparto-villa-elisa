import { useState, useMemo } from "react";

export type SortDir = "asc" | "desc";
export type SortState = { key: string; dir: SortDir } | null;

/**
 * Auto-detects the comparable type of a value:
 * - Numbers (or numeric strings) → numeric sort
 * - ISO / common date strings → chronological sort
 * - Everything else → locale-aware string sort (handles accents, etc.)
 */
function toComparable(value: unknown): number | string {
  if (value === null || value === undefined || value === "") return "";

  if (typeof value === "number") return value;
  if (value instanceof Date) return value.getTime();

  const str = String(value).trim();

  // Pure numeric string (integers and decimals)
  if (/^-?\d+(\.\d+)?$/.test(str)) return parseFloat(str);

  // ISO date: 2024-01-15 or 2024-01-15T…
  if (/^\d{4}-\d{2}-\d{2}/.test(str)) {
    const ms = Date.parse(str);
    if (!isNaN(ms)) return ms;
  }

  // Common date formats: 15/01/2024 or 15-01-2024
  if (/^\d{2}[\/\-]\d{2}[\/\-]\d{4}$/.test(str)) {
    const [d, m, y] = str.split(/[\/\-]/).map(Number);
    const ms = Date.parse(`${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`);
    if (!isNaN(ms)) return ms;
  }

  // String: normalize to lowercase for locale-aware comparison
  return str.toLowerCase();
}

function compareAny(a: unknown, b: unknown): number {
  const ca = toComparable(a);
  const cb = toComparable(b);

  if (typeof ca === "number" && typeof cb === "number") return ca - cb;
  if (typeof ca === "string" && typeof cb === "string") {
    return ca.localeCompare(cb, "es", { sensitivity: "base" });
  }
  // Mixed types: numbers before strings
  if (typeof ca === "number") return -1;
  if (typeof cb === "number") return 1;
  return 0;
}

/**
 * Reusable sort hook for table columns.
 *
 * @param data - Array to sort (typically after filtering, before pagination)
 * @param getters - Optional custom value extractors for computed columns.
 *                  Keys should match the column key strings used in toggleSort().
 *
 * @example
 * const { sorted, toggleSort, getSortDir } = useSort(filtered, {
 *   rolNombre: (u) => u.rol?.nombre ?? "",
 *   count:     (m) => m._count ?? 0,
 * });
 *
 * // 3-state cycle per column: none → asc → desc → none
 * <th onClick={() => toggleSort("nombre")}>
 *   Nombre <SortIcon dir={getSortDir("nombre")} />
 * </th>
 */
export function useSort<T extends object>(
  data: T[],
  getters?: Partial<Record<string, (item: T) => unknown>>,
  initialSort?: SortState,
) {
  const [sortState, setSortState] = useState<SortState>(initialSort ?? null);

  /** Cycle: none → asc → desc → none */
  function toggleSort(key: string) {
    setSortState((prev) => {
      if (!prev || prev.key !== key) return { key, dir: "asc" };
      if (prev.dir === "asc") return { key, dir: "desc" };
      return null;
    });
  }

  /** Returns "asc", "desc", or null for the given column key */
  function getSortDir(key: string): SortDir | null {
    return sortState?.key === key ? sortState.dir : null;
  }

  const sorted = useMemo(() => {
    if (!sortState) return data;
    const { key, dir } = sortState;
    return [...data].sort((a, b) => {
      const getter = getters?.[key];
      const va = getter ? getter(a) : (a as Record<string, unknown>)[key];
      const vb = getter ? getter(b) : (b as Record<string, unknown>)[key];
      const cmp = compareAny(va, vb);
      return dir === "asc" ? cmp : -cmp;
    });
  }, [data, sortState]);

  return { sorted, sortState, toggleSort, getSortDir };
}
