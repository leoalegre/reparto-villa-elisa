import { z } from "../../client/examples-zod.ts";
export const schema = z.object({
  fecha: z.iso.date(),
  responsable: z.string().trim().min(1),
  referencia: z.string().trim().min(1),
  notas: z.string(),
  lineas: z
    .array(
      z.object({
        nombre: z.string().trim().min(1),
        cantidad: z.number().positive().max(10000),
        valor: z.number().nonnegative().max(1e7),
      }),
    )
    .min(1),
});
export type Draft = z.infer<typeof schema>;
export type Doc = Draft & { id: number };
export function cents(d: Draft) {
  return d.lineas.reduce(
    (t, l) => t + Math.round((l.valor * l.cantidad + Number.EPSILON) * 100),
    0,
  );
}
export function blank(): Draft {
  return {
    fecha: new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 10),
    referencia: "",
    responsable: "",
    notas: "",
    lineas: [],
  };
}
