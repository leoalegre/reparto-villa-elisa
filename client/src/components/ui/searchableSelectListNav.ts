import { useCallback, useEffect, useMemo, useRef, useState } from "react";

export type ListNavOption = { id: number; label: string };

export type ListNavRow = { kind: "empty" } | { kind: "option"; id: number; label: string };

export function buildListNavRows(filteredOptions: ListNavOption[], allowEmpty: boolean): ListNavRow[] {
  const rows: ListNavRow[] = [];
  if (allowEmpty) rows.push({ kind: "empty" });
  for (const opt of filteredOptions) {
    rows.push({ kind: "option", id: opt.id, label: opt.label });
  }
  return rows;
}

export function initialActiveIndex(rows: ListNavRow[], selectedValue: number): number {
  if (rows.length === 0) return -1;
  const idx = rows.findIndex((row) =>
    row.kind === "empty" ? selectedValue === 0 : row.id === selectedValue,
  );
  return idx >= 0 ? idx : 0;
}

export function moveActiveIndex(current: number, delta: number, length: number): number {
  if (length <= 0) return -1;
  const base = current < 0 ? 0 : current;
  const next = base + delta;
  if (next < 0) return 0;
  if (next >= length) return length - 1;
  return next;
}

export function optionIdFromRow(row: ListNavRow | undefined): number | null {
  if (!row) return null;
  return row.kind === "empty" ? 0 : row.id;
}

export function listOptionDomId(listId: string, index: number): string {
  return `${listId}-opt-${index}`;
}

type UseSearchableSelectListNavParams = {
  open: boolean;
  value: number;
  filteredOptions: ListNavOption[];
  allowEmpty: boolean;
  listId: string;
};

export function useSearchableSelectListNav({
  open,
  value,
  filteredOptions,
  allowEmpty,
  listId,
}: UseSearchableSelectListNavParams) {
  const rows = useMemo(
    () => buildListNavRows(filteredOptions, allowEmpty),
    [filteredOptions, allowEmpty],
  );
  const [activeIndex, setActiveIndex] = useState(-1);
  const optionRefs = useRef<Map<number, HTMLButtonElement>>(new Map());
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (!open) {
      wasOpenRef.current = false;
      setActiveIndex(-1);
      return;
    }

    if (!wasOpenRef.current) {
      wasOpenRef.current = true;
      setActiveIndex(initialActiveIndex(rows, value));
      return;
    }

    if (rows.length === 0) {
      setActiveIndex(-1);
      return;
    }

    setActiveIndex((current) => {
      const currentRow = rows[current];
      if (currentRow) {
        const currentId = optionIdFromRow(currentRow);
        const visibleIndex = rows.findIndex((row) => optionIdFromRow(row) === currentId);
        if (visibleIndex >= 0) return visibleIndex;
      }
      return initialActiveIndex(rows, value);
    });
  }, [open, rows, value]);

  useEffect(() => {
    if (!open || activeIndex < 0) return;
    const el = optionRefs.current.get(activeIndex);
    if (el && typeof el.scrollIntoView === "function") {
      el.scrollIntoView({ block: "nearest" });
    }
  }, [activeIndex, open]);

  const move = useCallback(
    (delta: number) => {
      if (rows.length === 0) return;
      setActiveIndex((current) => moveActiveIndex(current, delta, rows.length));
    },
    [rows.length],
  );

  const selectActive = useCallback((): number | null => {
    if (activeIndex < 0 || activeIndex >= rows.length) return null;
    return optionIdFromRow(rows[activeIndex]);
  }, [activeIndex, rows]);

  const registerOptionRef = useCallback((index: number, el: HTMLButtonElement | null) => {
    if (el) optionRefs.current.set(index, el);
    else optionRefs.current.delete(index);
  }, []);

  const getOptionDomId = useCallback((index: number) => listOptionDomId(listId, index), [listId]);

  const activeDescendantId = activeIndex >= 0 ? getOptionDomId(activeIndex) : undefined;

  return {
    rows,
    activeIndex,
    setActiveIndex,
    activeDescendantId,
    getOptionDomId,
    registerOptionRef,
    move,
    selectActive,
  };
}
