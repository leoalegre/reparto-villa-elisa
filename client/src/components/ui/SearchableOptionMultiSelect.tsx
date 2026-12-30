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
import { computeFloatingPanelPos, type FloatingPanelPos } from "../../utils/floatingPanelPosition";
import type { SearchableOptionSelectOption } from "./SearchableOptionSelect";
import styles from "./SearchableOptionMultiSelect.module.css";

export type SearchableOptionMultiSelectProps = {
  options: SearchableOptionSelectOption[];
  /** [] = Todas / sin filtro. */
  value: number[];
  onChange: (ids: number[]) => void;
  disabled?: boolean;
  emptyLabel?: string;
  placeholder?: string;
  searchPlaceholder?: string;
  id?: string;
  className?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string | undefined;
};

function normalizeForSearch(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "");
}

function formatSelectionLabel(count: number): string {
  if (count === 1) return "1 seleccionada";
  return `${count} seleccionadas`;
}

export const SearchableOptionMultiSelect = memo(function SearchableOptionMultiSelect({
  options,
  value,
  onChange,
  disabled = false,
  emptyLabel = "Todas",
  placeholder,
  searchPlaceholder = "Buscar…",
  id: idProp,
  className: classNameProp,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
}: SearchableOptionMultiSelectProps) {
  const autoId = useId();
  const triggerId = idProp ?? autoId;
  const emptyText = placeholder ?? emptyLabel;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [panelPos, setPanelPos] = useState<FloatingPanelPos | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const deferredQuery = useDeferredValue(query);
  const selectedSet = useMemo(() => new Set(value), [value]);

  const normalizedOptions = useMemo(
    () =>
      options.map((option) => ({
        ...option,
        normalizedLabel: normalizeForSearch(option.label),
      })),
    [options],
  );

  const filtered = useMemo(() => {
    const raw = deferredQuery.trim();
    if (!raw) return normalizedOptions;
    const q = normalizeForSearch(raw);
    return normalizedOptions.filter((o) => o.normalizedLabel.includes(q));
  }, [normalizedOptions, deferredQuery]);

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

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const toggleId = useCallback(
    (id: number) => {
      if (selectedSet.has(id)) {
        onChange(value.filter((v) => v !== id));
      } else {
        onChange([...value, id]);
      }
    },
    [onChange, selectedSet, value],
  );

  const displayText = value.length > 0 ? formatSelectionLabel(value.length) : "";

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
          onKeyDown={(e) => e.stopPropagation()}
        />
        <ul className={styles.list} role="listbox" aria-multiselectable="true">
          <li role="presentation">
            <button
              type="button"
              role="option"
              className={[styles.option, value.length === 0 ? styles.optionSelected : ""].filter(Boolean).join(" ")}
              aria-selected={value.length === 0}
              onClick={() => onChange([])}
            >
              <input
                type="checkbox"
                className={styles.checkbox}
                checked={value.length === 0}
                readOnly
                tabIndex={-1}
                aria-hidden
              />
              <span className={styles.optionLabel}>{emptyLabel}</span>
            </button>
          </li>
          {filtered.map((opt) => {
            const checked = selectedSet.has(opt.id);
            return (
              <li key={opt.id} role="presentation">
                <button
                  type="button"
                  role="option"
                  className={[styles.option, checked ? styles.optionSelected : ""].filter(Boolean).join(" ")}
                  aria-selected={checked}
                  onClick={() => toggleId(opt.id)}
                >
                  <input
                    type="checkbox"
                    className={styles.checkbox}
                    checked={checked}
                    readOnly
                    tabIndex={-1}
                    aria-hidden
                  />
                  <span className={styles.optionLabel}>{opt.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
        {filtered.length === 0 && query.trim() !== "" ? (
          <p className={styles.emptyHint}>Sin coincidencias.</p>
        ) : null}
        <div className={styles.panelFooter}>
          <button type="button" className={styles.doneBtn} onClick={() => setOpen(false)}>
            Listo
          </button>
        </div>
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
