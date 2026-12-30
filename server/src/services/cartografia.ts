import { readFileSync } from "node:fs";
import { booleanPointInPolygon } from "@turf/boolean-point-in-polygon";
import type { Punto } from "../schemas/repartos.js";
import { AppError } from "../utils/AppError.js";

export const mapaId = "ve-202612";
export const origen: Punto = [-58.4023201, -32.1631903];
export const salida = "José Manuel Estrada 1306";
type Linea = { nombre: string; puntos: Punto[] };
type Plano = {
  alturas: [string, number, Punto][];
  limite: Punto[];
  vias: (Linea & { tipo: string })[];
  calles: (Linea & { inicio: number; fin: number })[];
};
const planos = new Map<string, Plano>();
export function plano(version = mapaId) {
  if (!/^[a-z0-9-]+$/.test(version))
    throw new AppError("Versión de mapa inválida.", 503);
  if (!planos.has(version)) {
    try {
      planos.set(
        version,
        JSON.parse(
          readFileSync(
            new URL("../../cartografia/" + version + ".json", import.meta.url),
            "utf8",
          ),
        ),
      );
    } catch {
      throw new AppError(
        "Falta el plano del reparto. Reintentá cuando esté disponible.",
        503,
      );
    }
  }
  return planos.get(version)!;
}
export function dentro(p: Punto) {
  return booleanPointInPolygon(p, {
    type: "Polygon",
    coordinates: [plano().limite],
  });
}
export const distancia = (a: Punto, b: Punto) =>
  Math.hypot((a[0] - b[0]) * 94200, (a[1] - b[1]) * 111000);
function interpolar(linea: Linea, fraccion: number): Punto {
  const ps = linea.puntos;
  const largos = ps.slice(1).map((b, i) => distancia(ps[i], b));
  let resto = largos.reduce((a, b) => a + b, 0) * fraccion;
  for (const [i, d] of largos.entries()) {
    if (d > 0 && resto <= d)
      return [
        ps[i][0] + ((ps[i + 1][0] - ps[i][0]) * resto) / d,
        ps[i][1] + ((ps[i + 1][1] - ps[i][1]) * resto) / d,
      ];
    resto -= d;
  }
  return ps[ps.length - 1];
}
export function normal(text: string) {
  return text
    .toUpperCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^A-Z0-9]+/g, " ")
    .trim();
}
const calle = (text: string) =>
  normal(text).replace(
    /^(?:(?:CALLE|AV|AVDA|AVENIDA|BV|BVD|BVARD|BULEVARD|BULEVAR|BOULEVARD|DR|DOCTOR|GRL|GENERAL|GRAL)\s+)+/,
    "",
  );
const alias: Record<string, string> = {
  SCHROEDER: "SCHOEDER",
  "INTENDENTE LINO L CHURRUARIN": "LINO CHURRUARIN",
  "INTENDENTE LINO CHURRUARIN": "LINO CHURRUARIN",
  "E RIETER": "RIETER",
  "EMILIO PORTENIE": "EMILIO PORTENIER",
  "ALEJANDRO IRUNGARAY": "IRUNGARAY",
  "EL EUCALIPTUS": "EUCALIPTUS",
  "EL OMBU": "OMBU",
  "REPUBLICA ORIENTAL DEL URUGUAY": "R O DEL URUGUAY",
};
function buscarVia(v: string) {
  const via = alias[v] ?? v;
  const catalogo = plano().calles;
  let candidatas = catalogo.filter((c) => calle(c.nombre) === via);
  if (!candidatas.length) {
    const partes = via.split(" ");
    candidatas = catalogo.filter((c) => {
      const palabras = calle(c.nombre).split(" ");
      return (
        palabras.at(-1) === partes.at(-1) &&
        partes
          .slice(0, -1)
          .every((p) =>
            palabras.some(
              (w) => w === p || (p.length === 1 && w.startsWith(p)),
            ),
          )
      );
    });
  }
  return candidatas;
}
// Proyectar sobre la calle de la dirección, sin mover la puerta que se muestra
// en el mapa. En una esquina la transversal puede estar físicamente más cerca.
const ejes = new Map<string, Linea[]>();
function callesViales() {
  if (!ejes.size) {
    for (const via of plano().vias) {
      if (
        !via.nombre ||
        ["verde", "agua", "footway", "path", "cycleway", "steps"].includes(
          via.tipo,
        )
      )
        continue;
      const opciones = buscarVia(calle(via.nombre));
      if (opciones.length !== 1) continue;
      const k = opciones[0].nombre;
      if (!ejes.has(k)) ejes.set(k, []);
      ejes.get(k)!.push(via);
    }
  }
  return ejes;
}
export function accesoVial(p: Punto, domicilio: string) {
  const clave = direccion(domicilio).clave;
  const nombre = clave.replace(/ \d+(?: (?:BIS|[A-Z]))?$/, "");
  const vias = callesViales().get(nombre);
  if (!vias) return p;
  let best = Infinity,
    resultado = p;
  for (const via of vias) {
    for (let i = 1; i < via.puntos.length; i++) {
      const [x, y] = via.puntos[i - 1],
        [x2, y2] = via.puntos[i];
      const u = (x2 - x) * 94200,
        v = (y2 - y) * 111000;
      const largo = Math.hypot(u, v);
      if (!largo) continue;
      const t =
        ((p[0] - x) * 94200 * u + (p[1] - y) * 111000 * v) / (largo * largo);
      // Evitar quedar exactamente en el nodo compartido con otra calle.
      const margen = Math.min(0.5, 1.5 / largo);
      const fraccion = Math.max(margen, Math.min(t, 1 - margen));
      const q: Punto = [x + (x2 - x) * fraccion, y + (y2 - y) * fraccion];
      const d = distancia(p, q);
      if (d < best) {
        resultado = q;
        best = d;
      }
    }
  }
  return resultado;
}
type Ref = { n: number; p: Punto };
let indice: Map<string, Ref[]> | undefined;
function referencias() {
  if (indice) return indice;
  indice = new Map();
  const names = new Map<string, string>();
  for (const [nombre, n, p] of plano().alturas) {
    if (!names.has(nombre)) {
      const v = calle(nombre),
        matches = buscarVia(v);
      names.set(nombre, matches.length === 1 ? matches[0].nombre : v);
    }
    const k = names.get(nombre)!;
    if (!indice.has(k)) indice.set(k, []);
    indice.get(k)!.push({ n, p });
  }
  for (const list of indice.values()) list.sort((a, b) => a.n - b.n);
  return indice;
}
// Las referencias de altura son sugerencias, incluso si coincide el número.
export function estimar(refs: Ref[], n: number): Punto | null {
  const exact = refs.filter((a) => a.n === n);
  if (exact.length)
    return exact.every((a) => distancia(a.p, exact[0].p) < 30)
      ? exact[0].p
      : null;
  for (const side of [refs.filter((a) => a.n % 2 === n % 2), refs]) {
    const hi = side.findIndex((a) => a.n > n);
    if (hi < 1) continue;
    const a = side[hi - 1],
      b = side[hi];
    if (b.n - a.n > 350 || distancia(a.p, b.p) > 420) continue;
    const t = (n - a.n) / (b.n - a.n);
    return [a.p[0] + (b.p[0] - a.p[0]) * t, a.p[1] + (b.p[1] - a.p[1]) * t];
  }
  const near = refs.reduce<Ref | undefined>(
    (best, x) => (!best || Math.abs(x.n - n) < Math.abs(best.n - n) ? x : best),
    undefined,
  );
  return near && Math.abs(near.n - n) <= 35 ? near.p : null;
}
export function direccion(text: string, acceso = "") {
  const cp = text.match(/\(\s*0*(\d{4})0*\s*\)/);
  const limpio = normal(text.split("(")[0])
    .split(/\s+(?:PISO|DPTO|DEPTO|DEPARTAMENTO|VILLA ELISA|CP|ENTRE RIOS)\b/)[0]
    .replace(/\s+0*32650*$/, "");
  const match = limpio.match(
    /^(.+?)\s+(?:N |NRO |NUMERO )?0*(\d{1,5})(?:\s+(BIS|[A-Z]))?$/,
  );
  const pendiente = { clave: "", punto: null, ubicacion: "PENDIENTE" } as const;
  if (!match || +match[2] === 0 || (cp && cp[1] !== "3265")) return pendiente;
  const via = calle(match[1]),
    altura = Number(match[2]);
  if (!via || /\bS N$/.test(via)) return pendiente;
  const candidatas = buscarVia(via);
  if (candidatas.length > 1) return pendiente;
  const c = candidatas[0];
  const clave = [
    c?.nombre ?? via,
    altura,
    match[3],
    normal(acceso) ? "ACCESO " + normal(acceso) : "",
  ]
    .filter(Boolean)
    .join(" ");
  if (clave.length > 200) return pendiente;
  const aproximada = estimar(referencias().get(c?.nombre ?? via) ?? [], altura);
  if (aproximada && dentro(aproximada))
    return { clave, punto: aproximada, ubicacion: "APROXIMADA" };
  if (
    !c ||
    c.puntos.length < 2 ||
    altura < c.inicio ||
    altura > c.fin ||
    c.fin === c.inicio
  )
    return { ...pendiente, clave };
  const punto = interpolar(c, (altura - c.inicio) / (c.fin - c.inicio));
  return { clave, punto, ubicacion: dentro(punto) ? "APROXIMADA" : "EXTERIOR" };
}
