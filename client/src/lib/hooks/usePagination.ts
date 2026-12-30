import { useState, useMemo } from "react";

export const PAGE_SIZE_OPTIONS = [10, 20, 50, 100] as const;
export type PageSize = (typeof PAGE_SIZE_OPTIONS)[number];

export interface UsePaginationResult<T> {
  page: number;
  pageSize: PageSize;
  totalPages: number;
  totalItems: number;
  paginated: T[];
  hasPrev: boolean;
  hasNext: boolean;
  goFirst: () => void;
  goLast: () => void;
  goPrev: () => void;
  goNext: () => void;
  goTo: (p: number) => void;
  setPageSize: (s: PageSize) => void;
  /** Índice del primer elemento visible (1-based) */
  fromItem: number;
  /** Índice del último elemento visible (1-based) */
  toItem: number;
}

export function usePagination<T>(items: T[], defaultPageSize: PageSize = 50): UsePaginationResult<T> {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSizeState] = useState<PageSize>(defaultPageSize);

  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

  // Si el filtro reduce la lista y la página actual ya no existe, volver a la 1
  const safePage = Math.min(page, totalPages);

  const paginated = useMemo(
    () => items.slice((safePage - 1) * pageSize, safePage * pageSize),
    [items, safePage, pageSize]
  );

  function goTo(p: number) { setPage(Math.max(1, Math.min(totalPages, p))); }
  function goFirst() { setPage(1); }
  function goLast()  { setPage(totalPages); }
  function goPrev()  { setPage((p) => Math.max(1, p - 1)); }
  function goNext()  { setPage((p) => Math.min(totalPages, p + 1)); }

  function setPageSize(s: PageSize) {
    setPageSizeState(s);
    setPage(1);
  }

  const fromItem = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const toItem   = Math.min(safePage * pageSize, totalItems);

  return {
    page: safePage,
    pageSize,
    totalPages,
    totalItems,
    paginated,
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
  };
}
