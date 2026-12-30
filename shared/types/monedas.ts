/** Identificadores locales para los formateadores de importes. */
export const MONEDA_ARS = 1 as const;
export const MONEDA_USD = 2 as const;

export type MonedaIdFija = typeof MONEDA_ARS | typeof MONEDA_USD;
