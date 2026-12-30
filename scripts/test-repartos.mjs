// Ejecutar únicamente sobre el ensayo local iniciado con su propia MariaDB y OSRM.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { writeFileSync, mkdirSync } from "node:fs";
import { plano, dentro } from "../server/dist/services/cartografia.js";
const secret = process.env.ADMIN_PASSWORD;
if (process.env.REPARTOS_ENSAYO !== "1" || !secret)
  throw Error("Activá el ensayo local descartable.");
const origin = "http://127.0.0.1:44272",
  base = origin + "/WebCorreoVillaElisa/api/";
const run = randomUUID().slice(0, 8);
let cookie = "";
async function api(
  path = "",
  method = "GET",
  body,
  code = 200,
  prefix = "sistema/repartos",
) {
  const res = await fetch(base + prefix + path, {
    method,
    headers: { origin, cookie, "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
  });
  const pdf = res.headers.get("content-type")?.includes("application/pdf");
  const data = pdf ? Buffer.from(await res.arrayBuffer()) : await res.json();
  assert.equal(
    res.status,
    code,
    method + " " + path + " " + res.status + " " + (data?.error ?? ""),
  );
  if (prefix === "auth/login")
    cookie = res.headers.get("set-cookie").split(";")[0];
  return data;
}
await api("", "GET", undefined, 401);
await api("", "POST", { usuario: "admin", clave: secret }, 200, "auth/login");
const admin = cookie;
const solo = {
  numero: "00001",
  cliente: "Prueba",
  direccion: "Av. Mitre 1301",
  original: "Av. Mitre 1301",
};
const sorted = plano()
  .vias.filter((v) => v.nombre && v.puntos.some(dentro))
  .flatMap((v) => v.puntos.filter(dentro));
const points = [...new Map(sorted.map((p) => [p.join(","), p])).values()];
const make = (i) => ({
  ...solo,
  numero: String(i + 1).padStart(5, "0"),
  direccion: "Calle de prueba " + run + " " + (1000 + i),
  original: "Prueba " + i,
  punto: points[Math.floor((i * points.length) / 30)],
  confirmada: true,
});
const sample = Array.from({ length: 18 }, (_, i) => make(i));
sample.push(
  { ...sample[0], numero: "00019" },
  { ...sample[0], numero: "00020" },
);
const input = {
  referencia: "Control " + run,
  fecha: "2026-08-19",
  version: 0,
  pedidos: sample,
};
await api(
  "/ubicar",
  "POST",
  [{ ...solo, punto: [0, 0], confirmada: true }],
  400,
);
const demo = await api("/ubicar", "POST", [
  { ...solo, direccion: "DR GUTIERREZ 00155" },
  { ...solo, direccion: "Gutiérrez 155 (3265) VILLA ELISA" },
]);
assert.equal(demo.length, 1);
const draft = await api(
  "",
  "POST",
  { ...input, pedidos: [{ ...solo, direccion: "Sin altura" }] },
  201,
);
const path = "/" + draft.id;
await api(path + "/pdf?version=1", "GET", undefined, 400);
await api(path + "/calcular", "POST", { version: 1 }, 400);
const provisional = await api(
  "",
  "POST",
  {
    ...input,
    referencia: "Ajuste temporal",
    pedidos: [
      {
        ...solo,
        direccion: "Sin altura",
        punto: points[10],
        confirmada: false,
      },
    ],
  },
  201,
);
const reabierto = await api("/" + provisional.id);
assert.deepEqual(reabierto.paradas[0].punto, points[10]);
assert.equal(reabierto.paradas[0].ubicacion, "APROXIMADA");
await api("/" + provisional.id + "/pdf?version=1", "GET", undefined, 400);
const guardado = await api(path, "PUT", { ...input, version: 1 });
assert.equal(guardado.cantidadPedidos, 20);
assert.equal(guardado.cantidadParadas, 18);
await api(path, "PUT", { ...input, version: 1 }, 409);
const learned = await api("/ubicar", "POST", [
  { ...sample[0], punto: null, confirmada: false },
]);
assert.equal(learned[0].ubicacion, "CONFIRMADA");
const t = Date.now();
const listo = await api(path + "/calcular", "POST", { version: 2 });
assert.equal(listo.estado, "LISTO");
assert.ok(Math.abs(listo.recorrido[0][0] + 58.40246) < 0.000035);
assert.ok(Math.abs(listo.recorrido[0][1] + 32.163072) < 0.000035);
assert.deepEqual(
  listo.paradas.map((p) => p.orden),
  Array.from({ length: 18 }, (_, i) => i + 1),
);
console.log(
  "18 paradas",
  Date.now() - t,
  "ms",
  listo.metros,
  "m",
  listo.segundos,
  "s",
);
const pdf = await api(path + "/pdf?version=3");
assert.equal(pdf.subarray(0, 4).toString(), "%PDF");
mkdirSync(".local", { recursive: true });
writeFileSync(".local/prueba.pdf", pdf);
const renamed = await api(path, "PUT", {
  ...input,
  version: 3,
  referencia: run,
});
assert.equal(renamed.estado, "LISTO");
await api(path + "/pdf?version=3", "GET", undefined, 409);
const prev = renamed.paradas.find((p) => p.pedidos.length === 3);
const fix = sample.map((p, i) =>
  [0, 18, 19].includes(i)
    ? { ...p, punto: points[10], revision: prev.revision }
    : p,
);
const edited = await api(path, "PUT", { ...input, version: 4, pedidos: fix });
assert.equal(edited.estado, "BORRADOR");
await api(path + "/pdf?version=5", "GET", undefined, 409);
const rol = await api(
  "",
  "POST",
  { nombre: "Lector " + run, permisos: [] },
  201,
  "sistema/roles",
);
const clave = randomUUID() + "B6";
const usuario = "prueba" + run;
await api(
  "",
  "POST",
  { usuario, nombre: "Lector " + run, idRol: rol.id, idEstado: 1, clave },
  201,
  "sistema/usuarios",
);
cookie = "";
await api("", "POST", { usuario, clave }, 200, "auth/login");
await api(path);
await api(path, "PUT", {}, 403);
await api(path + "/anular", "POST", { version: 5 }, 403);
cookie = admin;
await api(path + "/anular", "POST", { version: 5 });
await api(path, "PUT", { ...input, version: 6 }, 409);
assert.equal((await api(path)).estado, "ANULADO");
const lote20 = Array.from({ length: 20 }, (_, i) => ({
  ...make(i),
  direccion: "Prueba veinte " + run + " " + (i + 1),
}));
const start = Date.now();
assert.equal((await api("/ubicar", "POST", lote20)).length, 20);
console.log("Ubicación 20", Date.now() - start, "ms");
const draft20 = await api("", "POST", { ...input, pedidos: lote20 }, 201);
const t20 = Date.now();
const res = await api("/" + draft20.id + "/calcular", "POST", { version: 1 });
console.log("20 paradas", Date.now() - t20, "ms", res.metodo, "id", res.id);
const tPdf = Date.now();
const archivo = await api("/" + draft20.id + "/pdf?version=2");
console.log("PDF 20", Date.now() - tPdf, "ms", archivo.length, "bytes");
const prueba = await api(
  "",
  "POST",
  { ...input, referencia: "Carrera", pedidos: lote20 },
  201,
);
const calc = api("/" + prueba.id + "/calcular", "POST", { version: 1 }, 409);
await new Promise((done) => setTimeout(done, 55));
await api("/" + prueba.id, "PUT", {
  ...input,
  referencia: "Revisado",
  version: 1,
  pedidos: lote20.slice(0, 15),
});
await calc;
const ruta15 = await api("/" + prueba.id + "/calcular", "POST", { version: 2 });
assert.equal(ruta15.paradas.length, 15);
assert.equal(ruta15.version, 3);
const list = await api("?q=" + run + "&limit=1&offset=1");
assert.equal(list.total, 2);
assert.equal(list.sumas.cantidadPedidos, 40);
console.log(
  "OK: carga, ubicación, permisos, historial, fechas, versión, PDF y anulación",
);
