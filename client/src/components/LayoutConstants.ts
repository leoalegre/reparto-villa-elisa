/**
 * Constantes y tipos del Layout (menú, permisos, temas).
 * En un archivo aparte para que Layout.tsx solo exporte componentes
 * y Vite pueda aplicar Fast Refresh correctamente.
 */

import type { ReactNode } from "react";

export type SidebarTheme =
  | "deepTech"
  | "midnightBlue"
  | "enterprise"
  | "cloudWhite"
  | "softGlass";

export type SidebarThemeCategory = "dark" | "light" | "colorful";

export const SIDEBAR_THEME_OPTIONS: ReadonlyArray<{
  id: SidebarTheme;
  label: string;
  category: SidebarThemeCategory;
}> = [
  { id: "deepTech", label: "Deep Tech", category: "dark" },
  { id: "midnightBlue", label: "Midnight Blue", category: "dark" },
  { id: "enterprise", label: "Claro", category: "light" },
  { id: "cloudWhite", label: "Cloud White", category: "light" },
  { id: "softGlass", label: "Soft Glass", category: "colorful" },
] as const;

const LEGACY_SIDEBAR_THEME_MAP: Record<string, SidebarTheme> = {
  enterprise: "enterprise",
  deepTech: "deepTech",
  midnightBlue: "midnightBlue",
  cloudWhite: "cloudWhite",
  softGlass: "softGlass",
  dark: "deepTech",
  oxford: "deepTech",
  taller: "deepTech",
  obsidianTech: "deepTech",
  royalGraphite: "deepTech",
  navyContrast: "midnightBlue",
  charcoal: "midnightBlue",
  grisGaleria: "enterprise",
  nordicIce: "enterprise",
  cleanMint: "cloudWhite",
  silkPearl: "cloudWhite",
  linen: "cloudWhite",
  esencia: "softGlass",
  softGlassLavender: "softGlass",
  softGlassSky: "softGlass",
};

export function normalizeSidebarTheme(value: string | null | undefined): SidebarTheme {
  if (!value) return "midnightBlue";
  return LEGACY_SIDEBAR_THEME_MAP[value] ?? "midnightBlue";
}

/** Códigos de permiso para visibilidad del menú (tabla modulosfunciones.Codigo en BD). */
export interface NavItemDef {
  to: string;
  label: string;
  codigoPermiso?: string;
  codigosPermisoAny?: readonly string[];
  end?: boolean;
  state?: unknown;
  children?: NavItemDef[];
}

export interface NavGroupDef {
  label: string;
  icon: ReactNode;
  iconsByTheme?: Partial<Record<SidebarTheme, ReactNode>>;
  groupId?: string;
  codigoPermiso?: string;
  items: NavItemDef[];
}
