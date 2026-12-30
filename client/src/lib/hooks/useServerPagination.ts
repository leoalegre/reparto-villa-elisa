import { useMemo } from "react";
import type { PageSize } from "./usePagination";
import type { UsePaginationResult } from "./usePagination";

/**
 * Paginación server-side: total y items vienen del servidor.
 * El padre debe pasar page, setPage, pageSize, setPageSize y al cambiar refetch con limit/offset.
 */
export function useServerPagination<T>(params: {
  items: T[];
  total: number;
  page: number;
  setPage: (p: number | ((prev: number) => number)) => void;
  pageSize: number;
  setPageSize: (s: PageSize) => void;
}): UsePaginationResult<T> {
  const { items, total, page, setPage, pageSize, setPageSize } = params;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const fromItem = total === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const toItem = Math.min(safePage * pageSize, total);

  const goTo = (p: number) => setPage(Math.max(1, Math.min(totalPages, p)));
  const goFirst = () => setPage(1);
  const goLast = () => setPage(totalPages);
  const goPrev = () => setPage((p) => Math.max(1, p - 1));
  const goNext = () => setPage((p) => Math.min(totalPages, p + 1));

  return useMemo(
    () => ({
      page: safePage,
      pageSize: pageSize as PageSize,
      totalPages,
      totalItems: total,
      paginated: items,
      hasPrev: safePage > 1,
      hasNext: safePage < totalPages,
      goFirst,
      goLast,
      goPrev,
      goNext,
      goTo,
      setPageSize,
      fromItem,
      toItem,
    }),
    [items, total, safePage, pageSize, totalPages, fromItem, toItem]
  );
}

export { PAGE_SIZE_OPTIONS } from "./usePagination";
