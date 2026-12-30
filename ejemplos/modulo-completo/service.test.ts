import { it, expect } from "vitest";
import { repository } from "./service";
import { blank, schema, cents } from "./schema";
it("suma el filtro completo y pagina aparte", () => {
  const db = repository(),
    p = new URLSearchParams("persona=Ana&limit=2");
  const a = db.list(p);
  p.set("offset", "2");
  const b = db.list(p);
  expect(a.total).toBe(13);
  expect(a.sum).toBe(22750);
  expect(b.sum).toBe(a.sum);
  expect(b.rows[0].id).not.toBe(a.rows[0].id);
});
it("rechaza cabecera vacía y calcula por renglón", () => {
  expect(schema.safeParse(blank()).success).toBe(false);
  expect(
    cents({ ...blank(), lineas: [{ nombre: "A", cantidad: 3, valor: 1.15 }] }),
  ).toBe(345);
});
it("guarda y edita sin duplicar", () => {
  const db = repository();
  const a = db.save(db.get(1)!, 0);
  db.save({ ...a, referencia: "Editado" }, a.id);
  expect(db.get(a.id)?.referencia).toBe("Editado");
  expect(db.list(new URLSearchParams()).total).toBe(27);
});
