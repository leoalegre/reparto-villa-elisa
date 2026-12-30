import { z } from "zod";

export const viewId = 6;
export const repartoColumns = {
  fecha: "Fecha",
  referencia: "Reparto",
  estado: "Estado",
  cantidadPedidos: "Pedidos",
  cantidadParadas: "Paradas",
  metros: "Distancia",
  segundos: "Manejo",
};
export const grants = [
  "repartos.leer",
  "repartos.crear",
  "repartos.editar",
  "repartos.anular",
];
export const version = z.object({
  version: z.coerce.number().int().positive(),
});
const punto = z.tuple([
  z.number().min(-180).max(180),
  z.number().min(-90).max(90),
]);
export type Punto = z.infer<typeof punto>;
export const rows = z
  .array(
    z.object({
      numero: z.string().trim().max(80),
      cliente: z.string().trim().max(180),
      direccion: z.string().trim().min(1, "Completá la dirección.").max(300),
      original: z.string().max(300),
      acceso: z.string().trim().max(50).default(""),
      punto: punto.nullish(),
      confirmada: z.boolean().default(false),
      revision: z.number().int().nonnegative().default(0),
    }),
  )
  .min(1)
  .max(500);
export const ficha = z.object({
  fecha: z.iso.date(),
  referencia: z.string().trim().max(120),
  pedidos: rows,
  version: z.number().int().nonnegative(),
});
export type Ficha = z.infer<typeof ficha>;
export const filtros = z.object({
  q: z.string().trim().max(120).default(""),
  desde: z.iso.date().optional(),
  hasta: z.iso.date().optional(),
  estado: z.enum(["BORRADOR", "LISTO", "ANULADO"]).optional(),
  offset: z.coerce.number().int().min(0).default(0),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  dir: z.enum(["desc", "asc"]).default("desc"),
});
export type Filtros = z.infer<typeof filtros>;
