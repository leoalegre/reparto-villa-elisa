import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEventHandler } from "react";
import {
  formatImporteArForEdit,
  formatImporteArNumero,
  formatMonedaAr,
  isInputAmountUnset,
  parseImporteArArgentina,
  parseImporteArSigned,
  sanitizeImporteArKeyboardInput,
  sanitizeImporteArSignedKeyboardInput,
} from "../../utils/formatMoneda";
import { roundMoney2 } from "../../utils/currencyConversion";
import { getCaretAfterSanitize } from "../../utils/inputCaret";

export type InputImporteArProps = {
  value: number | null;
  onChange: (value: number | null) => void;
  disabled?: boolean;
  className?: string;
  id?: string;
  /** Si true, propaga el valor parseado en cada tecla (utilidades rápidas como el convertidor). */
  liveUpdate?: boolean;
  /** `moneda`: `$` al desenfocar (default). `numero`: solo dígitos AR sin símbolo (cantidad, %). */
  blurFormat?: "moneda" | "numero";
  /** Permite signo negativo al inicio (cobros/pagos standalone). */
  allowNegative?: boolean;
  /** Si true, 0 es un valor explícito (p. ej. ajuste de saldo a cero). Default: vacío. */
  allowZero?: boolean;
  onKeyDown?: KeyboardEventHandler<HTMLInputElement>;
  "aria-label"?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string | undefined;
};

/**
 * Importe en pesos: al desenfocar muestra formato moneda AR ($, miles con punto, decimales con coma).
 * Al enfocar usa formato liviano sin miles ni decimales forzados para facilitar la edición.
 */
export function InputImporteAr({
  value,
  onChange,
  disabled,
  className,
  id,
  liveUpdate = false,
  blurFormat = "moneda",
  allowNegative = false,
  allowZero = false,
  onKeyDown,
  "aria-label": ariaLabel,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
}: InputImporteArProps) {
  const [focused, setFocused] = useState(false);
  const [draft, setDraft] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const caretRef = useRef<{ start: number; end: number } | null>(null);
  const lastExternalValueRef = useRef(value);

  const formatBlurred = (n: number) =>
    blurFormat === "numero" ? formatImporteArNumero(roundMoney2(n)) : formatMonedaAr(roundMoney2(n));

  const formatForEdit = (n: number) => formatImporteArForEdit(roundMoney2(n));

  const hasValue = allowZero
    ? value != null && Number.isFinite(value)
    : !isInputAmountUnset(value) && Number.isFinite(value!);

  function emitParsed(parsed: number | null) {
    if (parsed == null) {
      onChange(null);
      return;
    }
    if (parsed === 0) {
      onChange(allowZero ? 0 : null);
      return;
    }
    onChange(roundMoney2(parsed));
  }

  const blurredDisplay = hasValue ? formatBlurred(value!) : "";

  useEffect(() => {
    if (!focused) {
      setDraft("");
      lastExternalValueRef.current = value;
      return;
    }
    // Valor cargado async (p. ej. modal línea) mientras el campo ya tiene foco.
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
        const next = allowNegative
          ? sanitizeImporteArSignedKeyboardInput(raw)
          : sanitizeImporteArKeyboardInput(raw);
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
          const parsed = allowNegative ? parseImporteArSigned(next) : parseImporteArArgentina(next);
          emitParsed(parsed);
        }
      }}
      onBlur={() => {
        const parsed = allowNegative ? parseImporteArSigned(draft) : parseImporteArArgentina(draft);
        emitParsed(parsed);
        setFocused(false);
      }}
      onKeyDown={onKeyDown}
      aria-label={ariaLabel}
      aria-invalid={ariaInvalid}
      aria-describedby={ariaDescribedBy}
    />
  );
}
