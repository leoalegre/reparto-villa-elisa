/**
 * Input numérico con soporte para null (vacío cuando no enfocado).
 * Usa `form-input` por defecto; sin spinners nativos de type=number.
 */
import { useState, useEffect } from "react";
import { isInputAmountUnset } from "../../utils/formatMoneda";
import styles from "./InputNumero.module.css";

export type InputNumeroProps = {
  value: number | null;
  onChange: (value: number | null) => void;
  id?: string;
  disabled?: boolean;
  min?: number;
  step?: number | "any";
  className?: string;
  style?: React.CSSProperties;
  placeholder?: string;
  /** Si true, 0 es un valor explícito (p. ej. ajuste de stock a cero). Default: vacío. */
  allowZero?: boolean;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
};

export function InputNumero({
  value,
  onChange,
  id,
  disabled,
  min,
  step = "any",
  className,
  style,
  placeholder,
  allowZero = false,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
}: InputNumeroProps) {
  const [focused, setFocused] = useState(false);
  const [editValue, setEditValue] = useState("");
  useEffect(() => {
    if (!focused) setEditValue("");
  }, [focused, value]);
  const isUnset = allowZero ? value == null : isInputAmountUnset(value);
  const display = focused ? editValue : isUnset ? "" : String(value);
  const resolvedClass = [styles.input, className ?? "form-input"].filter(Boolean).join(" ");
  return (
    <input
      type="number"
      inputMode="decimal"
      id={id}
      min={min}
      step={step}
      placeholder={placeholder}
      value={display}
      onFocus={() => {
        setFocused(true);
        setEditValue(isUnset ? "" : String(value));
      }}
      onChange={(e) => setEditValue(e.target.value)}
      onBlur={() => {
        const raw = editValue.trim();
        if (raw === "") onChange(null);
        else {
          const n = Number(raw);
          if (!Number.isFinite(n)) onChange(null);
          else if (n === 0) onChange(allowZero ? 0 : null);
          else onChange(n);
        }
        setFocused(false);
      }}
      disabled={disabled}
      className={resolvedClass}
      style={style}
      aria-invalid={ariaInvalid}
      aria-describedby={ariaDescribedBy}
    />
  );
}
