import { request } from "./core";
import type { Resource } from "../components/LayoutMenu";
export type Row = { id: number; nombre: string; [field: string]: unknown };
export type Col = {
  id?: number;
  nombre: string;
  codigo: string;
  mostrar: boolean;
};
export type Draft = {
  nombre: string;
  usuario?: string;
  clave?: string;
  email?: string | null;
  idRol?: number;
  idEstado?: number;
  idModulo?: number;
  codigo?: string;
  permisos?: number[];
  columnas?: Col[];
};
export const admin = (k: Resource) => {
  const base = "/sistema/" + k;
  return {
    list: (q: string, dir: string, offset: number, limit: number) =>
      request<{ rows: Row[]; total: number }>(
        base +
          "?" +
          new URLSearchParams({
            q,
            dir,
            offset: String(offset),
            limit: String(limit),
          }),
      ),
    record: (id: number) => request<Draft>(base + "/" + id),
    options: () => request<Record<string, Row[]>>(base + "/opciones"),
    columns: () => request<Col[]>(base + "/columnas"),
    preferences: (cols: Col[]) =>
      request<void>(base + "/columnas", {
        method: "PUT",
        body: JSON.stringify(cols),
      }),
    save: (id: number, draft: Draft) =>
      request<{ id: number }>(base + (id ? "/" + id : ""), {
        method: id ? "PUT" : "POST",
        body: JSON.stringify(draft),
      }),
    remove: (id: number) =>
      request<{ id: number }>(base + "/" + id, { method: "DELETE" }),
  };
};
