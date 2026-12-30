import { expect, it } from "vitest";
import { createUser, prefs, schemas, query } from "./admin.js";
it("valida datos de acceso", () => {
  expect(
    createUser.safeParse({
      nombre: "Ana",
      usuario: "ana",
      idRol: 1,
      idEstado: 1,
    }).success,
  ).toBe(false);
});
it("requiere una columna visible", () => {
  expect(prefs.safeParse([{ id: 1, mostrar: false }]).success).toBe(false);
});
it("rechaza códigos duplicados", () => {
  const col = { nombre: "A", codigo: "a", mostrar: true };
  expect(
    schemas.vistas.safeParse({ nombre: "Vista", columnas: [col, col] }).success,
  ).toBe(false);
});
it("limita páginas", () =>
  expect(query.safeParse({ limit: 1000 }).success).toBe(false));
