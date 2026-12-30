import { z } from "zod";
import type { Entrada, Parada, Punto, Resumen } from "../api/repartos";
const fila = z.object({
  numero: z.string().max(80),
  cliente: z.string().max(180),
  direccion: z.string().min(1).max(300),
  original: z.string().max(300),
});
export function importar(text: string) {
  const result: Entrada[] = [];
  for (const [i, raw] of text.split(/\r\n?|\n/).entries()) {
    if (!raw.trim()) continue;
    const cells = raw.split("\t").map((s) => s.trim());
    if (
      !result.length &&
      /^direcci[oó]n$|^domicilio$/i.test(cells[cells.length - 1]) &&
      (cells.length === 1 || /pedido|pieza|c[oó]digo|nro/i.test(cells[0]))
    )
      continue;
    const [numero, cliente, direccion] =
      cells.length === 1 ? ["", "", cells[0]] : cells;
    const row = fila.safeParse({
      numero,
      cliente,
      direccion,
      original: direccion,
    });
    if (
      !row.success ||
      (cells.length !== 1 && (cells.length !== 3 || !numero || !cliente))
    )
      throw Error(
        "Revisá la fila " +
          (i + 1) +
          ". Pegá una dirección o tres columnas (pedido, cliente y dirección).",
      );
    result.push(row.data);
  }
  if (!result.length) throw Error("Ingresá al menos una dirección.");
  return result;
}
export const entradas = (ps: Parada[]) =>
  ps.flatMap((p) =>
    p.pedidos.map((e) => ({
      ...e,
      acceso: p.acceso,
      punto: p.punto,
      confirmada: p.ubicacion === "CONFIRMADA",
      revision: p.revision,
    })),
  );
export const mapaUrl = ([x, y]: Punto) =>
  "https://www.google.com/maps/dir/?api=1&destination=" +
  encodeURIComponent(y + "," + x) +
  "&travelmode=driving";
export const fechaLocal = () =>
  new Intl.DateTimeFormat("sv-SE", {
    timeZone: "America/Argentina/Buenos_Aires",
  }).format(new Date());
export const km = (m: number | null) =>
  m === null
    ? "—"
    : (m / 1000).toLocaleString("es-AR", { maximumFractionDigits: 2 }) + " km";
export const minutos = (s: number | null) =>
  s === null ? "—" : Math.ceil(s / 60) + " min";
export function descargar(blob: Blob, r: Resumen) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "Reparto-" + r.fecha + "-" + r.id + ".pdf";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
