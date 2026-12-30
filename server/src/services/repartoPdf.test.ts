import { it, expect } from "vitest";
import { generarPdf } from "./repartoPdf.js";
import { mapaId, origen } from "./cartografia.js";
import type { Registro } from "./repartos.js";

it("genera el plano vectorial, la ampliación y la lista con las fuentes locales", async () => {
  const paradas = Array.from({ length: 18 }, (_, i) => ({
    orden: i + 1,
    punto: origen,
    pedidos: Array.from({ length: i === 0 ? 3 : 1 }, (_, j) => ({
      direccion: "Dirección de prueba 1000",
      cliente: "Ejemplo Álvarez",
      numero: String(i * 3 + j),
    })),
  }));
  const row = {
    id: 1,
    fecha: new Date("2026-05-01"),
    referencia: "Ejemplo",
    origen,
    mapa: mapaId,
    recorrido: [origen, [-58.406, -32.163]],
    cantidadPedidos: 20,
    cantidadParadas: 18,
    paradas,
  } as unknown as Registro;
  const raw = (await generarPdf(row)).toString("latin1");
  expect(raw.startsWith("%PDF-")).toBe(true);
  expect(raw.match(/\/Type \/Page\b/g)?.length).toBeGreaterThanOrEqual(4);
  expect(raw).toContain("/FontFile2");
  expect(raw).not.toContain("/Subtype /Image");
  expect(raw).toContain("%%EOF");
});
