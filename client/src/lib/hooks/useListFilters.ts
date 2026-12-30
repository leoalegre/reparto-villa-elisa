import { useState, useEffect } from "react";
import { useDebounce } from "./useDebounce";
import type { PageSize } from "./usePagination";

export type UseListFiltersOptions = {
  initialFilter?: string;
  debounceMs?: number;
  initialPage?: number;
  initialPageSize?: PageSize;
};

/**
 * Unifica estado de filtro de búsqueda, debounce y paginación.
 * Resetea la página a 1 cuando cambia el filtro efectivo (debounced).
 *
 * @example
 * const { filter, setFilter, debouncedFilter, page, setPage, pageSize, setPageSize } = useListFilters();
 * const listQuery = useClientesList(debouncedFilter || undefined, pageSize, (page - 1) * pageSize);
 */
export function useListFilters(options: UseListFiltersOptions = {}) {
  const {
    initialFilter = "",
    debounceMs = 400,
    initialPage = 1,
    initialPageSize = 50,
  } = options;

  const [filter, setFilter] = useState(initialFilter);
  const [page, setPage] = useState(initialPage);
  const [pageSize, setPageSize] = useState<PageSize>(initialPageSize);

  const debouncedFilter = useDebounce(filter, debounceMs);

  useEffect(() => {
    setPage(1);
  }, [debouncedFilter]);

  return {
    filter,
    setFilter,
    debouncedFilter,
    page,
    setPage,
    pageSize,
    setPageSize,
  };
}
