import { MONEDA_USD } from "@shared/types/monedas";
import { formatImporteArNumero, formatMonedaAr, formatMonedaUsd } from "./formatMoneda";

export type SupportedCurrency = "ARS" | "USD";

/** Formato moneda es-AR según código (alineado a `ventas_productos` / moneda de línea). */
export function formatCurrency(value: number, currency: SupportedCurrency): string {
  return currency === "USD" ? formatMonedaUsd(value) : formatMonedaAr(value);
}

/**
 * Precio en inputs de línea (modal): `$360,00` sin `US$`, parseable por `parseImporteArArgentina`.
 * La moneda de la línea va en el label `(ARS)` / `(USD)`.
 */
export function formatPrecioPesoEsAr(value: number): string {
  return `$ ${formatImporteArNumero(roundMoney2(value))}`;
}

/** Código moneda para UI (seed: ARS=1, USD=2). */
export function supportedCurrencyFromMonedaId(idMoneda: number): SupportedCurrency {
  return idMoneda === MONEDA_USD ? "USD" : "ARS";
}

export function roundMoney2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function normalizeSupportedCurrency(monedaNombre: string | null | undefined): SupportedCurrency | null {
  if (!monedaNombre) return null;
  const n = monedaNombre.trim().toUpperCase();
  if (n.includes("ARS") || n.includes("PESO")) return "ARS";
  if (n.includes("USD") || n.includes("DOLAR") || n.includes("DÓLAR")) return "USD";
  return null;
}

export function convertArsUsd(params: {
  from: SupportedCurrency;
  to: SupportedCurrency;
  amount: number;
  cotizacion?: number | null;
}): number {
  const { from, to, amount, cotizacion } = params;
  if (from === to) return roundMoney2(amount);
  if (!cotizacion || cotizacion <= 0) return 0;
  if (from === "ARS" && to === "USD") return roundMoney2(amount / cotizacion);
  if (from === "USD" && to === "ARS") return roundMoney2(amount * cotizacion);
  return roundMoney2(amount);
}
