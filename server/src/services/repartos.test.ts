import { describe, it, expect } from "vitest";
import {
  accesoVial,
  salida,
  direccion,
  dentro,
  origen,
  plano,
  estimar,
  distancia,
} from "./cartografia.js";
import { resolver } from "./orden.mjs";
import { ficha } from "../schemas/repartos.js";

describe("Cobertura y domicilios", () => {
  it("sale por Estrada aunque la transversal esté más cerca de la puerta", () => {
    const vial = accesoVial(origen, salida);
    expect(distancia(vial, [-58.402457, -32.163075])).toBeLessThan(2);
    expect(distancia(vial, origen)).toBeLessThan(25);
    expect(accesoVial(origen, "Dirección sin altura")).toEqual(origen);
  });
  it("incluye la sucursal, bordes y puntos de la ampliación, y excluye el exterior", () => {
    expect(dentro(origen)).toBe(true);
    expect(dentro(plano().limite[0])).toBe(true);
    expect(dentro([-58.414, -32.147])).toBe(true);
    expect(dentro([-58.414, -32.144])).toBe(false);
    expect(plano().alturas.every((a) => dentro(a[2]))).toBe(true);
  });
  it("agrupa alturas y conserva los accesos distintos", () => {
    const d = direccion(
      "Dr. Gutiérrez 000155 PISO . DPTO . (03265) VILLA ELISA",
    );
    expect(d.clave).toBe(direccion("GUTIERREZ 155").clave);
    expect(d.clave).not.toBe(direccion("GUTIERREZ 155", "Acceso B").clave);
    expect(direccion("Mitre 1301 A").clave).not.toBe(
      direccion("Mitre 1301", "A").clave,
    );
    expect(direccion("Av. Intendente Lino L Churruarín 1500").clave).toBe(
      direccion("Bv. Churruarin 1500").clave,
    );
    expect(direccion("AV. MITRE 001301 (3265)").ubicacion).toBe("APROXIMADA");
    expect(direccion("Mitre 1301").clave).toBe(
      direccion("Avenida Mitre 1301").clave,
    );
  });
  it("no confunde localidad, piso, código postal ni calles ambiguas", () => {
    for (const d of [
      "Calle sin altura (3265)",
      "Mitre piso 1",
      "Mitre 1200 (3267)",
      "Roude 155",
      "S/N",
      "Estrada 999999",
    ])
      expect(direccion(d).punto).toBeNull();
    expect(
      ficha.safeParse({
        version: 1,
        fecha: "2026-02-30",
        referencia: "",
        pedidos: [],
      }).success,
    ).toBe(false);
  });
  it("contrasta la interpolación con 40 alturas públicas retiradas del índice", () => {
    const points = plano().alturas;
    const errors: number[] = [];
    for (let i = 0; i < 40; i++) {
      const [name, n, real] =
        points[Math.floor(((i + 0.5) * points.length) / 40)];
      const others = points
        .filter(([s, h]) => s === name && h !== n)
        .map(([, h, p]) => ({ n: h, p }))
        .sort((a, b) => a.n - b.n);
      const p = estimar(others, n);
      if (p) errors.push(distancia(real, p));
    }
    errors.sort((a, b) => a - b);
    console.info("Referencias OSM sin consultar su propia altura", {
      sugeridas: errors.length,
      menosDe50m: errors.filter((e) => e < 50).length,
      medianaMetros: errors[Math.floor(errors.length / 2)],
      maximo: errors.at(-1),
    });
    expect(errors.length).toBeGreaterThan(20);
    expect(errors[Math.floor(errors.length / 2)]).toBeLessThan(60);
  });
});

describe("Orden de manejo", () => {
  it("elige el mínimo sin forzar el regreso ni la primera parada más cercana", () => {
    expect(
      resolver([
        [0, 1, 2],
        [20, 0, 15],
        [1, 1, 0],
      ]).orden,
    ).toEqual([2, 1]);
    expect(
      resolver([
        [0, 1],
        [null, 0],
      ]).orden,
    ).toEqual([1]);
    expect(
      resolver([
        [0, null],
        [1, 0],
      ]).orden,
    ).toEqual([]);
  });
  it("coincide con enumeración completa en matrices dirigidas", () => {
    for (let n = 2; n <= 8; n++) {
      const m = Array.from({ length: n }, (_, i) =>
        Array.from({ length: n }, (_, j) =>
          i === j ? 0 : 1 + ((i * 101 + j * 83 + i * j * 7) % 113),
        ),
      );
      const total = (i: number, left: number[]): number =>
        left.length
          ? Math.min(
              ...left.map(
                (j) =>
                  m[i][j] +
                  total(
                    j,
                    left.filter((k) => k !== j),
                  ),
              ),
            )
          : 0;
      const { orden } = resolver(m);
      expect(new Set(orden).size).toBe(n - 1);
      expect(orden.reduce((s, j, k) => s + m[orden[k - 1] ?? 0][j], 0)).toBe(
        total(
          0,
          m.slice(1).map((_, j) => j + 1),
        ),
      );
    }
  });
  it("identifica la aproximación para lotes mayores y conserva cada parada", () => {
    const m = Array.from({ length: 23 }, (_, i) =>
      Array.from({ length: 23 }, (_, j) => (i * 3 + j * 17) % 29),
    );
    const r = resolver(m);
    expect(r.metodo).toBe("Aproximado");
    expect(new Set(r.orden).size).toBe(22);
    expect(r.orden).not.toContain(0);
  });
});
