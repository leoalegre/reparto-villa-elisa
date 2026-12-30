import { readFileSync, existsSync } from "node:fs";
import SVGtoPDF from "svg-to-pdfkit";
import PDFDocument from "pdfkit";
import { plano, salida } from "./cartografia.js";
import type { Punto } from "../schemas/repartos.js";
import type { Registro } from "./repartos.js";

// En desarrollo se lee el original. El paquete incluye una copia del mismo SVG.
const marca = new URL("../../assets/logo.svg", import.meta.url);
const logo = readFileSync(
  existsSync(marca)
    ? marca
    : new URL("../../../client/src/components/logo.svg", import.meta.url),
  "utf8",
);
const fuente = (name: string, weight: number) =>
  readFileSync(
    new URL(
      "../../assets/fonts/" + name + "-latin-" + weight + "-normal.ttf",
      import.meta.url,
    ),
  );
const inter = fuente("inter", 400),
  strong = fuente("inter", 700),
  titulos = fuente("plus-jakarta-sans", 700);
const ink = "#171c26",
  teal = "#006855",
  blue = "#175fc9",
  white = "#ffffff";
const zip = (p: Punto[], i: 0 | 1) => p.map((a) => a[i]);
type Doc = PDFKit.PDFDocument;
function text(
  d: Doc,
  s: string,
  x: number,
  y: number,
  size: number,
  color = ink,
  bold = false,
) {
  d.fillColor(color)
    .font(bold ? "InterBold" : "Inter")
    .fontSize(size)
    .text(s, x, y, { lineBreak: false });
}
function encabezado(r: Registro) {
  return (
    r.fecha.toISOString().slice(0, 10).split("-").reverse().join("/") +
    "   /   Reparto " +
    r.id
  );
}
function mapa(d: Doc, r: Registro, foco?: Punto) {
  const datos = plano(r.mapa),
    line = r.recorrido as Punto[];
  const puntos = [r.origen as Punto, ...r.paradas.map((p) => p.punto as Punto)];
  const all = [...datos.limite, ...puntos, ...line];
  const xs = zip(all, 0),
    ys = zip(all, 1);
  const cx = foco?.[0] ?? (Math.min(...xs) + Math.max(...xs)) / 2,
    cy = foco?.[1] ?? (Math.min(...ys) + Math.max(...ys)) / 2;
  const w = 1750,
    h = 2150;
  const scale = foco
    ? 4
    : Math.min(
        (w - 100) / ((Math.max(...xs) - Math.min(...xs)) * 94200),
        (h - 150) / ((Math.max(...ys) - Math.min(...ys)) * 111000),
      );
  const project = ([lon, lat]: Punto): Punto => [
    w / 2 + (lon - cx) * 94200 * scale,
    h / 2 + 6 - (lat - cy) * 111000 * scale,
  ];
  const path = (points: Punto[]) => {
    d.moveTo(...project(points[0]));
    for (const p of points.slice(1)) d.lineTo(...project(p));
    return d;
  };
  d.addPage({ size: [w, h], margin: 0 });
  d.roundedRect(22, 15, 7, 26, 3).fill("#eebd31");
  d.font("Titulos")
    .fontSize(26)
    .fillColor(ink)
    .text(
      foco ? "Villa Elisa   /   Ampliación" : "Villa Elisa   /   Hoja de ruta",
      45,
      10,
      { lineBreak: false },
    );
  const title = encabezado(r) + "     ·     " + r.cantidadParadas + " paradas";
  d.font("InterBold").fontSize(22);
  text(d, title, w - d.widthOfString(title) - 25, 13, 22, ink, true);
  d.save()
    .rect(0, 54, w, h - 96)
    .clip()
    .rect(0, 54, w, h - 96)
    .fill("#edf1f4");
  path(datos.limite)
    .closePath()
    .lineWidth(2)
    .fillAndStroke("#e1e8ed", "#9caeba");
  for (const v of datos.vias)
    if (v.tipo === "verde") path(v.puntos).fill("#b2dfc5");
  const vias = datos.vias.filter((v) => v.tipo !== "verde");
  const major = /^(primary|secondary|trunk|tertiary)$/;
  for (const outer of [true, false])
    for (const v of vias) {
      const big = major.test(v.tipo);
      path(v.puntos)
        .lineWidth((big ? 13 : v.nombre ? 8 : 4) + (outer ? 2 : 0))
        .stroke(
          v.tipo === "agua"
            ? "#a9d7ec"
            : outer
              ? "#cbd6de"
              : big
                ? "#fff2c9"
                : white,
        );
    }
  d.lineJoin("round").lineCap("round");
  path(line).lineWidth(13).stroke(white);
  path(line).lineWidth(8).stroke(blue);
  let meters = 0;
  for (let i = 1; i < line.length; i++) {
    const [x, y] = project(line[i - 1]),
      [u, v] = project(line[i]);
    const len = Math.hypot(u - x, v - y);
    meters += len;
    if (meters < 110 || len < 15) continue;
    d.save()
      .translate((x + u) / 2, (y + v) / 2)
      .rotate((Math.atan2(v - y, u - x) * 180) / Math.PI);
    d.moveTo(-6, -6)
      .lineTo(6, 0)
      .lineTo(-6, 6)
      .lineWidth(3)
      .stroke(white)
      .restore();
    meters = 0;
  }
  const size = foco ? 21 : 12;
  const labels: { x: number; y: number; name: string }[] = [];
  d.font("Inter").fontSize(size);
  for (const v of vias
    .filter((v) => v.nombre)
    .sort((a, b) => b.puntos.length - a.puntos.length)) {
    const ps = v.puntos.map(project);
    for (let i = 0; i < ps.length - 1; i++) {
      let j = i + 1;
      const [x, y] = ps[i],
        width = d.widthOfString(v.nombre);
      while (
        j < ps.length - 1 &&
        Math.hypot(ps[j][0] - x, ps[j][1] - y) < width + 10
      )
        j++;
      const [u, vv] = ps[j],
        mx = (x + u) / 2,
        my = (y + vv) / 2;
      if (
        Math.hypot(u - x, vv - y) < width ||
        mx < width / 2 ||
        mx > w - width / 2 ||
        my < 64 + width / 2 ||
        my > h - 50 - width / 2
      )
        continue;
      if (
        labels.some(
          (l) =>
            Math.hypot(l.x - mx, l.y - my) <
            (l.name === v.nombre ? 410 : Math.min(width * 0.6, 75)),
        )
      )
        continue;
      const angle =
        (((Math.atan2(vv - y, u - x) * 180) / Math.PI + 450) % 180) - 90;
      d.save().translate(mx, my).rotate(angle);
      d.roundedRect(-width / 2 - 3, -size / 2 - 1, width + 6, size + 2, 2)
        .fillOpacity(0.9)
        .fill(white)
        .fillOpacity(1);
      text(d, v.nombre, -width / 2, -size * 0.59, size, "#344c61");
      d.restore();
      labels.push({ x: mx, y: my, name: v.nombre });
      i = j - 1;
    }
  }
  const used: Punto[] = [],
    zooms: Punto[] = [];
  const marks = puntos.map(project);
  marks.forEach(([x, y], i) => {
    if (x < 20 || x > w - 20 || y < 78 || y > h - 65) return;
    let a = x,
      b = y;
    if (used.some(([u, v]) => Math.hypot(u - x, v - y) < 49)) {
      if (
        !foco &&
        !zooms.some(
          (p) => Math.hypot(project(p)[0] - x, project(p)[1] - y) < 90,
        )
      )
        zooms.push(puntos[i]);
      for (let k = 0; k < 1000; k++) {
        const delta = 50 + Math.floor(k / 12) * 43;
        a = x + Math.cos((k * Math.PI) / 6) * delta;
        b = y + Math.sin((k * Math.PI) / 6) * delta;
        if (
          a > 25 &&
          a < w - 25 &&
          b > 80 &&
          b < h - 68 &&
          [...used, ...marks].every(([u, v]) => Math.hypot(a - u, b - v) > 47)
        )
          break;
      }
      d.moveTo(x, y).lineTo(a, b).lineWidth(2).stroke(ink);
      d.circle(x, y, 4).fill(ink);
    }
    used.push([a, b]);
    d.circle(a, b, 22)
      .lineWidth(3)
      .fillAndStroke(i ? teal : "#eebd31", white);
    const label = i ? String(i) : "S",
      fs = i > 99 ? 18 : 22;
    d.font("InterBold").fontSize(fs);
    text(
      d,
      label,
      a - d.widthOfString(label) / 2,
      b - fs * 0.59,
      fs,
      i ? white : ink,
      true,
    );
  });
  d.restore();
  // La flecha queda fuera del encuadre y nunca tapa una parada.
  d.moveTo(w - 55, h - 36)
    .lineTo(w - 45, h - 8)
    .lineTo(w - 55, h - 14)
    .lineTo(w - 65, h - 8)
    .closePath()
    .fill(ink);
  text(d, "N", w - 35, h - 34, 20, ink, true);
  text(
    d,
    "S   Salida       /       © OpenStreetMap contributors · openstreetmap.org/copyright       /       Límite urbano · Municipalidad de Villa Elisa",
    24,
    h - 33,
    16,
  );
  const m = foco ? 50 : 250;
  d.moveTo(w - 316, h - 20)
    .lineTo(w - 316 + m * scale, h - 20)
    .lineWidth(4)
    .stroke(ink);
  text(d, m + " m", w - 394, h - 32, 16);
  return zooms;
}

function lista(d: Doc, r: Registro) {
  let y = 0,
    pg = 0;
  function nueva() {
    d.addPage({ size: [600, 900], margin: 0 });
    pg++;
    d.save().rect(22, 16, 148, 44).clip();
    SVGtoPDF(d, logo, 22, -36, {
      width: 148,
      height: 148,
      assumePt: true,
      preserveAspectRatio: "xMidYMid meet",
    });
    d.restore();
    text(d, encabezado(r), 188, 25, 14, ink, true);
    text(d, "Lista " + pg, 515, 25, 13, "#545d6d", true);
    d.moveTo(28, 64).lineTo(572, 64).lineWidth(2).stroke("#eebd31");
    y = 78;
    if (pg === 1) {
      d.font("Titulos")
        .fontSize(21)
        .fillColor(ink)
        .text(r.referencia || "Reparto de Villa Elisa", 28, y, { width: 540 });
      y = d.y + 8;
      text(d, "Salida    /    " + salida, 28, y, 14, teal, true);
      text(
        d,
        r.cantidadParadas +
          " paradas     ·     " +
          r.cantidadPedidos +
          " pedidos     ·     " +
          ((r.metros ?? 0) / 1000).toFixed(1).replace(".", ",") +
          " km     ·     " +
          Math.ceil((r.segundos ?? 0) / 60) +
          " min de manejo",
        28,
        y + 25,
        14,
      );
      y += 65;
    }
  }
  nueva();
  for (const p of r.paradas) {
    let first = true;
    for (const item of p.pedidos) {
      const address = [item.direccion, p.acceso].filter(Boolean).join(" · ");
      const detail = [item.numero, item.cliente]
        .filter(Boolean)
        .join("   /   ");
      const height =
        d
          .font("InterBold")
          .fontSize(17)
          .heightOfString(address, { width: 474 }) +
        (detail
          ? d
              .font("Inter")
              .fontSize(15)
              .heightOfString(detail, { width: 474 }) + 6
          : 0) +
        24;
      if (y + height > 876) {
        nueva();
        first = true;
      }
      if (first) {
        d.circle(48, y + 21, 19).fill(teal);
        d.font("InterBold").fontSize(16);
        text(
          d,
          String(p.orden),
          48 - d.widthOfString(String(p.orden)) / 2,
          y + 11,
          16,
          white,
          true,
        );
      }
      d.font("InterBold")
        .fontSize(17)
        .fillColor(ink)
        .text(address, 86, y + 7, { width: 474 });
      if (detail)
        d.font("Inter")
          .fontSize(15)
          .fillColor("#465e73")
          .text(detail, 86, d.y + 4, { width: 474 });
      y += height;
      first = false;
      d.moveTo(26, y - 6)
        .lineTo(574, y - 6)
        .lineWidth(1)
        .stroke("#d9e3ea");
    }
  }
}
export async function generarPdf(r: Registro) {
  const d = new PDFDocument({
    autoFirstPage: false,
    info: { Title: "Reparto Villa Elisa " + r.id },
  });
  d.registerFont("Inter", inter)
    .registerFont("InterBold", strong)
    .registerFont("Titulos", titulos);
  const chunks: Buffer[] = [];
  const result = new Promise<Buffer>((resolve, reject) => {
    d.on("data", (b) => chunks.push(b));
    d.on("end", () => resolve(Buffer.concat(chunks)));
    d.on("error", reject);
  });
  const zooms = mapa(d, r);
  for (const p of zooms) mapa(d, r, p);
  lista(d, r);
  d.end();
  return result;
}
