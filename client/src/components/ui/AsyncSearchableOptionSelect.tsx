import { memo, useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { createPortal } from "react-dom";
import { useDebounce } from "../../lib/hooks/useDebounce";
import { computeFloatingPanelPos, type FloatingPanelPos } from "../../utils/floatingPanelPosition";
import { useSearchableSelectListNav } from "./searchableSelectListNav";
import styles from "./SearchableOptionSelect.module.css";
import type { SearchableOptionSelectOption } from "./SearchableOptionSelect";

export type AsyncSearchableOptionSelectProps = {
  value: number;
  onChange: (id: number) => void;
  /** Prefijo estable para React Query (ej. `CLIENTES_SEARCHABLE_SELECT_KEY`). */
  queryKeyPrefix: readonly unknown[];
  loadOptions: (search: string, signal: AbortSignal) => Promise<SearchableOptionSelectOption[]>;
  resolveOption?: (id: number, signal: AbortSignal) => Promise<SearchableOptionSelectOption | null>;
  enabled?: boolean;
  debounceMs?: number;
  disabled?: boolean;
  emptyLabel?: string;
  placeholder?: string;
  searchPlaceholder?: string;
  loadingHint?: string;
  id?: string;
  className?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string | undefined;
};

function mergeSelectedOption(
  options: SearchableOptionSelectOption[],
  selected: SearchableOptionSelectOption | null | undefined,
): SearchableOptionSelectOption[] {
  if (!selected) return options;
  const rest = options.filter((o) => o.id !== selected.id);
  return [selected, ...rest];
}

export const AsyncSearchableOptionSelect = memo(function AsyncSearchableOptionSelect({
  value,
  onChange,
  queryKeyPrefix,
  loadOptions,
  resolveOption,
  enabled = true,
  debounceMs = 300,
  disabled = false,
  emptyLabel = "Seleccionar…",
  placeholder,
  searchPlaceholder = "Buscar…",
  loadingHint = "Buscando…",
  id: idProp,
  className: classNameProp,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
}: AsyncSearchableOptionSelectProps) {
  const autoId = useId();
  const triggerId = idProp ?? autoId;
  const listId = `${triggerId}-list`;
  const emptyText = placeholder ?? emptyLabel;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [panelPos, setPanelPos] = useState<FloatingPanelPos | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const deferredQuery = useDebounce(query, debounceMs);

  const optionsQuery = useQuery({
    queryKey: [...queryKeyPrefix, "options", deferredQuery],
    queryFn: ({ signal }) => loadOptions(deferredQuery, signal),
    enabled: enabled && open,
    placeholderData: keepPreviousData,
  });

  const selectedQuery = useQuery({
    queryKey: [...queryKeyPrefix, "selected", value],
    queryFn: ({ signal }) => resolveOption!(value, signal),
    enabled: enabled && value > 0 && resolveOption != null,
    staleTime: 5 * 60_000,
  });

  const options = useMemo(
    () => mergeSelectedOption(optionsQuery.data ?? [], selectedQuery.data),
    [optionsQuery.data, selectedQuery.data],
  );

  const selected = useMemo(
    () => selectedQuery.data ?? options.find((o) => o.id === value) ?? null,
    [options, selectedQuery.data, value],
  );

  const listNav = useSearchableSelectListNav({
    open,
    value,
    filteredOptions: options,
    allowEmpty: true,
    listId,
  });

  const confirmSelection = useCallback(
    (id: number) => {
      onChange(id);
      setOpen(false);
    },
    [onChange],
  );

  const handleSearchKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      e.stopPropagation();
      if (e.key === "ArrowDown") {
        e.preventDefault();
        listNav.move(1);
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        listNav.move(-1);
        return;
      }
      if (e.key === "Enter") {
        const id = listNav.selectActive();
        if (id != null) {
          e.preventDefault();
          confirmSelection(id);
        }
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        setOpen(false);
      }
    },
    [confirmSelection, listNav],
  );

  const updatePanelPosition = useCallback(() => {
    const el = wrapRef.current;
    if (!el) return;
    setPanelPos(computeFloatingPanelPos(el));
  }, []);

  const schedulePanelPositionUpdate = useCallback(() => {
    if (rafRef.current != null) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      updatePanelPosition();
    });
  }, [updatePanelPosition]);

  useLayoutEffect(() => {
    if (!open) {
      setPanelPos(null);
      if (rafRef.current != null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      return;
    }
    schedulePanelPositionUpdate();
    const onScroll = () => schedulePanelPositionUpdate();
    const onResize = () => schedulePanelPositionUpdate();
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", onResize);
    const ro = new ResizeObserver(() => schedulePanelPositionUpdate());
    const el = wrapRef.current;
    if (el) ro.observe(el);
    return () => {
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onResize);
      ro.disconnect();
      if (rafRef.current != null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [open, schedulePanelPositionUpdate]);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      const t = e.target as Node;
      if (wrapRef.current?.contains(t)) return;
      if (panelRef.current?.contains(t)) return;
      setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  const displayText = value > 0 ? (selected?.label ?? `#${value}`) : "";
  const isLoading = optionsQuery.isFetching && !optionsQuery.data;
  const showEmpty =
    !isLoading && options.length === 0 && (deferredQuery.trim() !== "" || !optionsQuery.isPending);

  const triggerClassName = [classNameProp ?? "form-input", "form-select", styles.trigger].join(" ");

  const panel =
    open && panelPos ? (
      <div
        ref={panelRef}
        className={styles.panel}
        data-allow-modal-focus="true"
        style={{
          left: panelPos.left,
          width: panelPos.width,
          maxHeight: panelPos.maxHeight,
          ...(panelPos.top != null ? { top: panelPos.top } : { bottom: panelPos.bottom }),
        }}
        role="presentation"
      >
        <input
          type="search"
          className={`form-input ${styles.search}`}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={searchPlaceholder}
          autoComplete="off"
          autoFocus
          onKeyDown={handleSearchKeyDown}
        />
        <ul
          className={styles.list}
          role="listbox"
          id={listId}
          aria-activedescendant={listNav.activeDescendantId}
        >
          {listNav.rows.map((row, index) => {
            const isHighlighted = index === listNav.activeIndex;
            const optionId = listNav.getOptionDomId(index);
            if (row.kind === "empty") {
              return (
                <li key="empty" role="presentation">
                  <button
                    ref={(el) => listNav.registerOptionRef(index, el)}
                    id={optionId}
                    type="button"
                    role="option"
                    className={styles.option}
                    aria-selected={value === 0}
                    data-highlighted={isHighlighted || undefined}
                    onMouseEnter={() => listNav.setActiveIndex(index)}
                    onClick={() => confirmSelection(0)}
                  >
                    {emptyLabel}
                  </button>
                </li>
              );
            }
            return (
              <li key={row.id} role="presentation">
                <button
                  ref={(el) => listNav.registerOptionRef(index, el)}
                  id={optionId}
                  type="button"
                  role="option"
                  className={styles.option}
                  aria-selected={value === row.id}
                  data-highlighted={isHighlighted || undefined}
                  onMouseEnter={() => listNav.setActiveIndex(index)}
                  onClick={() => confirmSelection(row.id)}
                >
                  {row.label}
                </button>
              </li>
            );
          })}
        </ul>
        {isLoading ? <p className={styles.emptyHint}>{loadingHint}</p> : null}
        {showEmpty ? <p className={styles.emptyHint}>Sin coincidencias.</p> : null}
      </div>
    ) : null;

  return (
    <div ref={wrapRef} className={styles.wrap}>
      <button
        type="button"
        id={triggerId}
        className={triggerClassName}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-invalid={ariaInvalid}
        aria-describedby={ariaDescribedBy}
        onClick={() => !disabled && setOpen((o) => !o)}
      >
        <span className={styles.triggerText}>{displayText || emptyText}</span>
        <span className={styles.chevron} aria-hidden />
      </button>
      {panel != null ? createPortal(panel, document.body) : null}
    </div>
  );
});
