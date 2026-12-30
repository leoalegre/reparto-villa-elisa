import { it, expect } from "vitest";
import { importar, mapaUrl } from "./repartos";
it("lee Excel con encabezado y conserva ceros y departamentos", () => {
  const data = importar(
    "Pedido\tCliente\tDirección\r\n0012\tPersona de prueba\tMitre 1000 piso 5\r\n\r\nE-9\tEjemplo B\tSan Martín 900",
  );
  expect(data).toHaveLength(2);
  expect(data[0].numero).toBe("0012");
  expect(data[0].original).toContain("piso 5");
});
it("permite direcciones sueltas y avisa cuando el pegado está incompleto", () => {
  expect(importar("A 45\nB 144")[0].numero).toBe("");
  for (const text of [
    "",
    "123\tN\t",
    "123\t\tMitre 1000",
    "\tN\tMitre 1000",
    "123\tN",
    "123\tN\tA\tB",
  ])
    expect(() => importar(text)).toThrow();
});
it("abre indicaciones en auto con la coordenada en orden latitud y longitud", () => {
  const u = new URL(mapaUrl([-58.4, -32.16]));
  expect(u.searchParams.get("destination")).toBe("-32.16,-58.4");
  expect([...u.searchParams.keys()]).toEqual([
    "api",
    "destination",
    "travelmode",
  ]);
});
