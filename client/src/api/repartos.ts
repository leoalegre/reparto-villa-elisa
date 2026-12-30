import { request } from "./core";
import type { Col } from "./admin";

export type Punto = [number, number];
export type Pedido = {
  numero: string;
  cliente: string;
  direccion: string;
  original: string;
  fila?: number;
};
export type Entrada = Pedido & {
  acceso?: string;
  punto?: Punto | null;
  confirmada?: boolean;
  revision?: number;
};
export type Parada = {
  clave: string;
  acceso: string;
  punto: Punto | null;
  ubicacion: "PENDIENTE" | "APROXIMADA" | "EXTERIOR" | "CONFIRMADA";
  revision: number;
  pedidos: Pedido[];
  orden?: number;
  actual?: Punto | null;
};
export type Resumen = {
  id: number;
  version: number;
  fecha: string;
  referencia: string;
  estado: "BORRADOR" | "LISTO" | "ANULADO";
  cantidadPedidos: number;
  cantidadParadas: number;
  metros: number | null;
  segundos: number | null;
};
export type Detalle = Resumen & {
  origen: Punto;
  paradas: Parada[];
  recorrido: Punto[] | null;
  metodo: string | null;
};
export type Plano = {
  origen: Punto;
  salida: string;
  limite: Punto[];
  vias: { nombre: string; tipo: string; puntos: Punto[] }[];
};
type Lista = {
  rows: Resumen[];
  total: number;
  sumas: { cantidadPedidos: number | null; cantidadParadas: number | null };
};
export type Ficha = {
  id?: number;
  version: number;
  fecha: string;
  referencia: string;
  pedidos: Entrada[];
};
const base = "/sistema/repartos";
const data = (body: unknown, method = "POST") => ({
  method,
  body: JSON.stringify(body),
});
export const repartos = {
  lista: (params: string, signal: AbortSignal) =>
    request<Lista>(base + "?" + params, { signal }),
  detalle: (id: number, signal: AbortSignal) =>
    request<Detalle>(base + "/" + id, { signal }),
  columnas: () => request<Col[]>(base + "/columnas"),
  preferencias: (cols: Col[]) =>
    request<void>(base + "/columnas", data(cols, "PUT")),
  mapa: () => request<Plano>(base + "/mapa"),
  ubicar: (items: Entrada[]) =>
    request<Parada[]>(base + "/ubicar", data(items)),
  guardar: ({ id, ...body }: Ficha) =>
    request<Detalle>(
      base + (id ? "/" + id : ""),
      data(body, id ? "PUT" : "POST"),
    ),
  calcular: ({ id, version }: Resumen) =>
    request<Detalle>(base + "/" + id + "/calcular", data({ version })),
  anular: ({ id, version }: Resumen) =>
    request(base + "/" + id + "/anular", data({ version })),
  pdf: ({ id, version }: Resumen, signal?: AbortSignal) =>
    request<Blob>(
      base + "/" + id + "/pdf?version=" + version,
      { signal },
      "blob",
    ),
};
