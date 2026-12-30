import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  formatImporteArForEdit,
  formatMonedaUsd,
  isInputAmountUnset,
  parseMonedaUsdSigned,
  sanitizeImporteUsdSignedKeyboardInput,
} from "../../utils/formatMoneda";
import { roundMoney2 } from "../../utils/currencyConversion";
import { getCaretAfterSanitize } from "../../utils/inputCaret";

export type InputImporteUsdProps = {
  value: number | null;
  onChange: (value: number | null) => void;
  disabled?: boolean;
  className?: string;
  id?: string;
  /** Si true, propaga el valor parseado en cada tecla (utilidades rápidas como el convertidor). */
  liveUpdate?: boolean;
  "aria-label"?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string | undefined;
};

/**
 * Importe en dólares: al desenfocar muestra formato US$ (convención AR).
 * Al enfocar usa formato liviano sin miles ni decimales forzados para facilitar la edición.
 */
export function InputImporteUsd({
  value,
  onChange,
  disabled,
  className,
  id,
  liveUpdate = false,
  "aria-label": ariaLabel,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
}: InputImporteUsdProps) {
  const [focused, setFocused] = useState(false);
  const [draft, setDraft] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const caretRef = useRef<{ start: number; end: number } | null>(null);
  const lastExternalValueRef = useRef(value);

  const formatForEdit = (n: number) => formatImporteArForEdit(roundMoney2(n));

  const hasValue = !isInputAmountUnset(value) && Number.isFinite(value!);

  const blurredDisplay = hasValue ? formatMonedaUsd(roundMoney2(value!)) : "";

  useEffect(() => {
    if (!focused) {
      setDraft("");
      lastExternalValueRef.current = value;
      return;
    }
    if (value !== lastExternalValueRef.current) {
      lastExternalValueRef.current = value;
      setDraft(hasValue ? formatForEdit(value!) : "");
    }
  }, [focused, value, hasValue]);

  useLayoutEffect(() => {
    const caret = caretRef.current;
    const input = inputRef.current;
    if (!caret || !input || !focused) return;
    input.setSelectionRange(caret.start, caret.end);
    caretRef.current = null;
  }, [draft, focused]);

  return (
    <input
      ref={inputRef}
      type="text"
      id={id}
      inputMode="decimal"
      autoComplete="off"
      className={className}
      disabled={disabled}
      value={focused ? draft : blurredDisplay}
      onFocus={() => {
        setFocused(true);
        setDraft(hasValue ? formatForEdit(value!) : "");
      }}
      onChange={(e) => {
        const raw = e.target.value;
        const next = sanitizeImporteUsdSignedKeyboardInput(raw);
        const caret = e.target.selectionStart ?? raw.length;
        const selectionEnd = e.target.selectionEnd ?? caret;
        const nextCaret = getCaretAfterSanitize(raw, next, caret);
        const removed = caret - nextCaret;
        caretRef.current = {
          start: nextCaret,
          end: Math.max(nextCaret, selectionEnd - removed),
        };
        setDraft(next);
        if (liveUpdate) {
          const parsed = parseMonedaUsdSigned(next);
          onChange(parsed != null && parsed !== 0 ? roundMoney2(parsed) : null);
        }
      }}
      onBlur={() => {
        const parsed = parseMonedaUsdSigned(draft);
        if (parsed == null || parsed === 0) {
          onChange(null);
        } else {
          onChange(roundMoney2(parsed));
        }
        setFocused(false);
      }}
      aria-label={ariaLabel}
      aria-invalid={ariaInvalid}
      aria-describedby={ariaDescribedBy}
    />
  );
}
