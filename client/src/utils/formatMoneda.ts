/**
 * Formateo de moneda (Argentina: símbolo $, decimales con coma).
 */

import { MONEDA_USD } from "@shared/types/monedas";

/** Input importe/cantidad sin valor cargado: null o cero (se muestra vacío en UI). */
export function isInputAmountUnset(value: number | null | undefined): boolean {
  return value == null || value === 0;
}

/** Espacio legible entre símbolo monetario y dígitos (Intl suele usar NBSP fino). */
function ensureMonedaSymbolSpacing(formatted: string): string {
  return formatted
    .replace(/\u00a0/g, " ")
    .replace(/(US\$)([^\s])/gi, "$1 $2")
    .replace(/(^|-)(\$)([^\s])/g, (_, prefix, sym, rest) => `${prefix}${sym} ${rest}`);
}

export function formatMonedaAr(value: number): string {
  return ensureMonedaSymbolSpacing(
    new Intl.NumberFormat("es-AR", {
      style: "currency",
      currency: "ARS",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value),
  );
}

export function formatMonedaUsd(value: number): string {
  return ensureMonedaSymbolSpacing(
    new Intl.NumberFormat("es-AR", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value),
  );
}

export function parseMonedaAr(input: string): number {
  const cleaned = input.replace(/[^\d,-]/g, "").replace(",", ".");
  const n = parseFloat(cleaned);
  return Number.isFinite(n) ? n : 0;
}

/**
 * Importe en USD con convención AR (miles `.`, decimales `,`), p. ej. `US$ 1.234,56` o `-US$ 0,50`.
 * Acepta signo negativo para ajustes (p. ej. redondeo).
 */
export function parseMonedaUsdSigned(raw: string): number | null {
  const t = raw.trim();
  if (t === "") return null;
  let s = t.replace(/\u00a0/g, " ").replace(/\s/g, "");
  s = s.replace(/^US\$/i, "").replace(/^USD/i, "").replace(/^\$/g, "").trim();
  const neg = s.startsWith("-");
  if (neg) s = s.slice(1).trim();
  const u = parseImporteArArgentina(s);
  if (u == null) return null;
  return neg ? -u : u;
}

/** Número con separadores argentinos, sin símbolo (ej. `1.234,56`). Para mostrar al desenfocar. */
export function formatImporteArNumero(value: number): string {
  return new Intl.NumberFormat("es-AR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

/**
 * Formato liviano para editar importes/cantidades: sin miles ni decimales forzados.
 * Ej. `1540` → `"1540"`, `1540.5` → `"1540,5"`, `1540.56` → `"1540,56"`.
 */
export function formatImporteArForEdit(value: number): string {
  return new Intl.NumberFormat("es-AR", {
    useGrouping: false,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(value);
}

/** Cantidad / stock: mismos separadores que importe, sin `$` ni moneda. */
export function formatCantidadAr(value: number): string {
  return formatImporteArNumero(value);
}

/**
 * Precio en grillas de producto: miles `.` y decimales `,` como `formatImporteArNumero`;
 * prefijo `$` en moneda distinta de USD y `US$` cuando `idMoneda` es USD.
 */
export function formatPrecioProductoTabla(idMoneda: number, value: number): string {
  const n = formatImporteArNumero(value);
  if (idMoneda === MONEDA_USD) return `US$ ${n}`;
  return `$ ${n}`;
}

/**
 * Solo permite dígitos, punto y coma mientras el usuario escribe un importe (convención AR).
 * Evita letras y símbolos que `parseImporteArArgentina` igual ignoraría al desenfocar.
 */
export function sanitizeImporteArKeyboardInput(raw: string): string {
  return raw.replace(/[^\d.,]/g, "");
}

/**
 * Importe AR firmado con convención AR: dígitos, `.`, `,` y un `-` solo al inicio.
 */
export function sanitizeImporteArSignedKeyboardInput(raw: string): string {
  const trimmed = raw.trimStart();
  const neg = trimmed.startsWith("-");
  const withoutSign = (neg ? trimmed.slice(1) : trimmed).replace(/-/g, "");
  const digits = withoutSign.replace(/[^\d.,]/g, "");
  return neg ? `-${digits}` : digits;
}

/**
 * Importe en pesos con convención AR; acepta signo negativo (p. ej. devolución de cobro/pago).
 */
export function parseImporteArSigned(raw: string): number | null {
  const t = raw.trim();
  if (t === "") return null;
  let s = t.replace(/\$/g, "").replace(/\u00a0/g, "").replace(/\s/g, "").trim();
  if (s === "") return null;
  const neg = s.startsWith("-");
  if (neg) s = s.slice(1).trim();
  const u = parseImporteArArgentina(s);
  if (u == null) return null;
  return neg ? -u : u;
}

/**
 * Importe USD firmado con convención AR: dígitos, `.`, `,` y un `-` solo al inicio (p. ej. redondeo).
 */
export function sanitizeImporteUsdSignedKeyboardInput(raw: string): string {
  const trimmed = raw.trimStart();
  const neg = trimmed.startsWith("-");
  const withoutSign = (neg ? trimmed.slice(1) : trimmed).replace(/-/g, "");
  const digits = withoutSign.replace(/[^\d.,]/g, "");
  return neg ? `-${digits}` : digits;
}

/**
 * Miles con punto y decimales con coma (convención AR).
 * Si no hay coma decimal, los puntos se interpretan como separadores de miles.
 * Acepta `$`, espacios y espacio fino (NBSP).
 */
export function parseImporteArArgentina(raw: string): number | null {
  const t = raw.trim();
  if (t === "") return null;
  let s = t.replace(/\$/g, "").replace(/\u00a0/g, "").replace(/\s/g, "").trim();
  if (s === "") return null;
  const lastComma = s.lastIndexOf(",");
  const lastDot = s.lastIndexOf(".");
  let normalized: string;
  if (lastComma >= 0 && lastComma > lastDot) {
    const intRaw = s.slice(0, lastComma).replace(/\./g, "");
    const decRaw = s.slice(lastComma + 1).replace(/[^\d]/g, "").slice(0, 2);
    normalized = decRaw.length > 0 ? `${intRaw || "0"}.${decRaw}` : intRaw || "0";
  } else if (lastDot >= 0 && lastDot > lastComma) {
    normalized = s.replace(/,/g, "");
  } else {
    normalized = s.includes(".") ? s.replace(/\./g, "") : s.replace(/,/g, ".");
  }
  const n = parseFloat(normalized);
  if (!Number.isFinite(n) || n < 0) return null;
  return n;
}
