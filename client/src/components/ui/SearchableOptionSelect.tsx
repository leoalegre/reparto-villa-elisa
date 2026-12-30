import {
  memo,
  useCallback,
  useDeferredValue,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import {
  computeFloatingPanelPos,
  type FloatingPanelPos,
} from "../../utils/floatingPanelPosition";
import { useSearchableSelectListNav } from "./searchableSelectListNav";
import styles from "./SearchableOptionSelect.module.css";

export type SearchableOptionSelectOption = { id: number; label: string };

export type SearchableOptionSelectProps = {
  /** Opciones id + texto (ej. categorías de gasto). */
  options: SearchableOptionSelectOption[];
  /** 0 = sin selección (Todas / Seleccionar…). */
  value: number;
  onChange: (id: number) => void;
  disabled?: boolean;
  /** Texto del botón y primera fila cuando value es 0. */
  emptyLabel?: string;
  placeholder?: string;
  searchPlaceholder?: string;
  /**
   * Si false, no se muestra la fila vacía (id 0). Útil para enums obligatorios
   * (ej. Modo Precio/Porcentaje) donde “vacío” duplicaría una opción real.
   */
  allowEmpty?: boolean;
  /** id del botón (asociar con <label htmlFor>). */
  id?: string;
  className?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string | undefined;
};

function normalizeForSearch(s: string): string {
  return s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
}

export const SearchableOptionSelect = memo(function SearchableOptionSelect({
  options,
  value,
  onChange,
  disabled = false,
  emptyLabel = "Seleccionar…",
  placeholder,
  searchPlaceholder = "Buscar…",
  allowEmpty = true,
  id: idProp,
  className: classNameProp,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
}: SearchableOptionSelectProps) {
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
  const deferredQuery = useDeferredValue(query);

  const normalizedOptions = useMemo(
    () =>
      options.map((option) => ({
        ...option,
        normalizedLabel: normalizeForSearch(option.label),
      })),
    [options],
  );

  const selected = useMemo(
    () => normalizedOptions.find((o) => o.id === value),
    [normalizedOptions, value],
  );

  const filtered = useMemo(() => {
    const raw = deferredQuery.trim();
    if (!raw) return normalizedOptions;
    const q = normalizeForSearch(raw);
    return normalizedOptions.filter((o) => o.normalizedLabel.includes(q));
  }, [normalizedOptions, deferredQuery]);

  const listNav = useSearchableSelectListNav({
    open,
    value,
    filteredOptions: filtered,
    allowEmpty,
    listId,
  });

  const confirmSelection = useCallback(
    (id: number) => {
      onChange(id);
      setOpen(false);
      wrapRef.current?.querySelector("button")?.focus();
    },
    [onChange],
  );

  const handleSearchKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLElement>) => {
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
      if (e.key === "Tab") {
        setOpen(false);
        wrapRef.current?.querySelector("button")?.focus();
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
        wrapRef.current?.querySelector("button")?.focus();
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

  const short = options.length <= 8;
  useLayoutEffect(() => {
    if (open && short && panelPos)
      panelRef.current?.focus({ preventScroll: true });
  }, [open, short, !!panelPos]);
  const displayText = value > 0 ? (selected?.label ?? `#${value}`) : "";

  const triggerClassName = [
    classNameProp ?? "form-input",
    "form-select",
    styles.trigger,
  ].join(" ");

  const panel =
    open && panelPos ? (
      <div
        ref={panelRef}
        tabIndex={-1}
        onKeyDown={short ? handleSearchKeyDown : undefined}
        className={styles.panel}
        data-allow-modal-focus="true"
        style={{
          left: panelPos.left,
          width: panelPos.width,
          maxHeight: panelPos.maxHeight,
          ...(panelPos.top != null
            ? { top: panelPos.top }
            : { bottom: panelPos.bottom }),
        }}
        role="presentation"
      >
        {!short && (
          <input
            type="search"
            className={`form-input ${styles.search}`}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={searchPlaceholder}
            autoComplete="off"
            autoFocus={!window.matchMedia?.("(pointer:coarse)").matches}
            onKeyDown={handleSearchKeyDown}
          />
        )}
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
        {filtered.length === 0 && query.trim() !== "" ? (
          <p className={styles.emptyHint}>Sin coincidencias.</p>
        ) : null}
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
