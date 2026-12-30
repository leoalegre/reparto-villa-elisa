import type { UsePaginationResult, PageSize } from "../lib/hooks/usePagination";
import { PAGE_SIZE_OPTIONS } from "../lib/hooks/usePagination";
import { Tooltip } from "./ui/Tooltip";
import styles from "./Pagination.module.css";

interface PaginationProps {
  pag: UsePaginationResult<unknown>;
}

function IcoFirst() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="11 17 6 12 11 7" />
      <polyline points="18 17 13 12 18 7" />
    </svg>
  );
}

function IcoPrev() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="15 18 9 12 15 6" />
    </svg>
  );
}

function IcoNext() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="9 18 15 12 9 6" />
    </svg>
  );
}

function IcoLast() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="13 17 18 12 13 7" />
      <polyline points="6 17 11 12 6 7" />
    </svg>
  );
}

export function Pagination({ pag }: PaginationProps) {
  const {
    page,
    totalPages,
    totalItems,
    fromItem,
    toItem,
    hasPrev,
    hasNext,
    goFirst,
    goPrev,
    goNext,
    goLast,
    pageSize,
    setPageSize,
  } = pag;

  if (totalItems === 0) return null;

  return (
    <div className={`pagination-bar ${styles.bar}`}>
      <div className={styles.info}>
        {`Mostrando ${fromItem}-${toItem} de ${totalItems} registros`}
      </div>

      <div className={styles.nav}>
        <Tooltip content="Ir a la primera pagina">
          <button
            type="button"
            className={`btn btn-ghost btn-sm ${styles.navBtn}`}
            onClick={goFirst}
            disabled={!hasPrev}
            aria-label="Primera pagina"
          >
            <IcoFirst />
          </button>
        </Tooltip>
        <Tooltip content="Pagina anterior">
          <button
            type="button"
            className={`btn btn-ghost btn-sm ${styles.navBtn}`}
            onClick={goPrev}
            disabled={!hasPrev}
            aria-label="Pagina anterior"
          >
            <IcoPrev />
          </button>
        </Tooltip>

        <span className={styles.pageInfo}>
          Pagina <strong>{page}</strong> de <strong>{totalPages}</strong>
        </span>

        <Tooltip content="Pagina siguiente">
          <button
            type="button"
            className={`btn btn-ghost btn-sm ${styles.navBtn}`}
            onClick={goNext}
            disabled={!hasNext}
            aria-label="Pagina siguiente"
          >
            <IcoNext />
          </button>
        </Tooltip>
        <Tooltip content="Ir a la ultima pagina">
          <button
            type="button"
            className={`btn btn-ghost btn-sm ${styles.navBtn}`}
            onClick={goLast}
            disabled={!hasNext}
            aria-label="Ultima pagina"
          >
            <IcoLast />
          </button>
        </Tooltip>
      </div>

      <div className={styles.sizeSelector}>
        <span className={styles.sizeLabel}>Filas:</span>
        {PAGE_SIZE_OPTIONS.map((sizeOption) => (
          <Tooltip key={sizeOption} content={`Mostrar ${sizeOption} filas por pagina`}>
            <button
              type="button"
              className={`btn btn-sm ${pageSize === sizeOption ? "btn-primary" : "btn-ghost"} ${styles.sizeBtn} ${
                pageSize === sizeOption ? styles.sizeBtnActive : ""
              }`}
              onClick={() => setPageSize(sizeOption as PageSize)}
              aria-pressed={pageSize === sizeOption}
            >
              {sizeOption}
            </button>
          </Tooltip>
        ))}
      </div>
    </div>
  );
}
