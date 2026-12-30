import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { IcoClock } from "../Icons";
import { Tooltip } from "./Tooltip";
import { computeFloatingPanelPos, type FloatingPanelPos } from "../../utils/floatingPanelPosition";
import styles from "./TimePickerField.module.css";

type TimePickerFieldProps = {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  className?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string | undefined;
};

function pad(value: number): string {
  return value.toString().padStart(2, "0");
}

function normalizeTime(value: string): string {
  if (!/^\d{2}:\d{2}$/.test(value)) return "00:00";
  const [hRaw, mRaw] = value.split(":");
  const h = Number(hRaw);
  const m = Number(mRaw);
  if (!Number.isInteger(h) || !Number.isInteger(m)) return "00:00";
  if (h < 0 || h > 23 || m < 0 || m > 59) return "00:00";
  return `${pad(h)}:${pad(m)}`;
}

function currentArgentinaTime(): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "America/Buenos_Aires",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(new Date());
  const hour = parts.find((part) => part.type === "hour")?.value ?? "00";
  const minute = parts.find((part) => part.type === "minute")?.value ?? "00";
  return `${hour}:${minute}`;
}

export function TimePickerField({
  id: idProp,
  value,
  onChange,
  disabled = false,
  className = "form-input",
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
}: TimePickerFieldProps) {
  const autoId = useId();
  const triggerId = idProp ?? autoId;
  const normalizedValue = normalizeTime(value);
  const [draftValue, setDraftValue] = useState(normalizedValue);
  const [open, setOpen] = useState(false);
  const [panelPos, setPanelPos] = useState<FloatingPanelPos | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);

  const timeOptions = useMemo(
    () =>
      Array.from({ length: 24 * 4 }, (_, idx) => {
        const hour = Math.floor(idx / 4);
        const minute = (idx % 4) * 15;
        return `${pad(hour)}:${pad(minute)}`;
      }),
    [],
  );

  useEffect(() => {
    setDraftValue(normalizedValue);
  }, [normalizedValue]);

  const updatePanelPosition = useCallback(() => {
    const el = wrapRef.current;
    if (!el) return;
    setPanelPos(
      computeFloatingPanelPos(el, {
        minWidth: 112,
        preferredMaxHeight: 280,
        minHeight: 120,
      }),
    );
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
      const target = e.target as Node;
      if (wrapRef.current?.contains(target)) return;
      if (panelRef.current?.contains(target)) return;
      setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function applyTime(nextValue: string, close = false) {
    onChange(nextValue);
    setDraftValue(nextValue);
    if (close) setOpen(false);
  }

  function applyCurrentArgentinaTime() {
    applyTime(currentArgentinaTime(), true);
  }

  function commitDraft() {
    const committed = normalizeTime(draftValue);
    setDraftValue(committed);
    onChange(committed);
  }

  function handleDraftChange(nextValue: string) {
    const sanitized = nextValue.replace(/[^\d:]/g, "").slice(0, 5);
    if (sanitized.length === 2 && !sanitized.includes(":") && draftValue.length < sanitized.length) {
      setDraftValue(`${sanitized}:`);
      return;
    }
    setDraftValue(sanitized);
  }

  const panel =
    open && panelPos ? (
      <div
        ref={panelRef}
        className={styles.panel}
        data-allow-modal-focus="true"
        role="dialog"
        aria-label="Seleccionar hora"
        style={{
          left: panelPos.left,
          maxHeight: panelPos.maxHeight,
          ...(panelPos.top != null ? { top: panelPos.top } : { bottom: panelPos.bottom }),
        }}
      >
        <div className={styles.header}>
          <div className={styles.headerValue}>{normalizedValue}</div>
          <Tooltip content="Usar la hora actual de Argentina">
            <button type="button" className={styles.nowButton} onClick={applyCurrentArgentinaTime}>
              Ahora
            </button>
          </Tooltip>
        </div>

        <div className={styles.column}>
          <div className={styles.columnTitle}>Seleccionar hora</div>
          <div className={styles.options}>
            {timeOptions.map((time) => (
              <button
                key={time}
                type="button"
                className={`${styles.option} ${normalizedValue === time ? styles.optionActive : ""}`.trim()}
                onClick={() => applyTime(time, true)}
              >
                {time}
              </button>
            ))}
          </div>
        </div>
      </div>
    ) : null;

  return (
    <div ref={wrapRef} className={styles.wrap}>
      <div className={styles.triggerWrap} data-invalid={ariaInvalid ? "true" : undefined}>
        <input
          id={triggerId}
          type="text"
          inputMode="numeric"
          placeholder="00:00"
          value={draftValue}
          disabled={disabled}
          className={`${className} ${styles.triggerInput}`.trim()}
          aria-invalid={ariaInvalid}
          aria-describedby={ariaDescribedBy}
          onChange={(e) => handleDraftChange(e.target.value)}
          onBlur={commitDraft}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              commitDraft();
              setOpen(false);
            }
            if (e.key === "ArrowDown" && !open && !disabled) {
              e.preventDefault();
              setOpen(true);
            }
          }}
        />
        <Tooltip content="Abrir selector de hora">
          <button
            type="button"
            className={styles.triggerButton}
            disabled={disabled}
            aria-label="Seleccionar hora"
            aria-haspopup="dialog"
            aria-expanded={open}
            onClick={() => !disabled && setOpen((prev) => !prev)}
          >
            <span className={styles.triggerIcon} aria-hidden>
              <IcoClock size={15} />
            </span>
          </button>
        </Tooltip>
      </div>
      {panel != null ? createPortal(panel, document.body) : null}
    </div>
  );
}
