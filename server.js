"use strict";

const fs = require("fs");
const fsp = require("fs/promises");
const http = require("http");
const path = require("path");
const PDFDocument = require("pdfkit");

const PORT = Number(process.env.PORT) || 3000;
const PUBLIC_DIR = path.join(__dirname, "public");
const TILE_CACHE_DIR = path.join(__dirname, ".tile-cache");
const TILE_SIZE = 256;
const TILE_CACHE_MS = 7 * 24 * 60 * 60 * 1000;
const TILE_TIMEOUT_MS = 15000;
const MAX_TILES = 64;
const USER_AGENT =
  "reparto-villa-elisa/1.0 (PDF del recorrido; https://github.com/leoalegre/reparto-villa-elisa)";
const TILE_URL =
  process.env.OSM_TILE_URL || "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const OSM_COPYRIGHT = "© OpenStreetMap contributors";
const OSM_COPYRIGHT_URL = "https://www.openstreetmap.org/copyright";
const SALIDA_DEFAULT = {
  direccion: "José Manuel Estrada 1306",
  nombre: "Correo",
  lat: -32.1631903,
  lon: -58.4023201,
};

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".json": "application/json; charset=utf-8",
};

class TileDownloadError extends Error {
  constructor(message) {
    super(message);
    this.name = "TileDownloadError";
    this.code = "tile_download_failed";
  }
}

function sendJson(res, status, body) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(payload),
    "Cache-Control": "no-store",
  });
  res.end(payload);
}

function readBody(req, limit = 1_000_000) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > limit) {
        reject(Object.assign(new Error("payload_too_large"), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}

function toNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function cleanText(value) {
  return String(value || "").trim();
}

function fechaDeHoy() {
  return new Intl.DateTimeFormat("es-AR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date());
}

function parseParadas(rawParadas) {
  if (!Array.isArray(rawParadas)) return [];
  return rawParadas
    .filter((parada) => parada && typeof parada === "object")
    .filter((parada) => parada.confirmada !== false)
    .map((parada) => ({
      numero: toNumber(parada.numero),
      direccion: cleanText(parada.direccion),
      nombre: cleanText(parada.nombre),
      pieza: cleanText(parada.pieza),
      lat: toNumber(parada.lat),
      lon: toNumber(parada.lon),
    }))
    .filter(
      (parada) =>
        parada.numero != null &&
        parada.numero > 0 &&
        parada.direccion &&
        parada.lat != null &&
        parada.lon != null
    )
    .sort((a, b) => a.numero - b.numero);
}

function parseRecorrido(raw, salida, paradas) {
  const puntos = [];
  if (Array.isArray(raw)) {
    for (const punto of raw) {
      if (!Array.isArray(punto) || punto.length < 2) continue;
      const lat = toNumber(punto[0]);
      const lon = toNumber(punto[1]);
      if (lat == null || lon == null) continue;
      puntos.push([lat, lon]);
    }
  }
  if (puntos.length >= 2) return puntos;
  return [[salida.lat, salida.lon], ...paradas.map((parada) => [parada.lat, parada.lon])];
}

function parsePayload(body) {
  let data;
  try {
    data = JSON.parse(body.toString("utf8") || "{}");
  } catch (error) {
    const invalid = new Error("JSON inválido");
    invalid.status = 400;
    throw invalid;
  }

  const salidaIn = data.salida && typeof data.salida === "object" ? data.salida : {};
  const salida = {
    direccion: cleanText(salidaIn.direccion) || SALIDA_DEFAULT.direccion,
    nombre: cleanText(salidaIn.nombre) || SALIDA_DEFAULT.nombre,
    lat: toNumber(salidaIn.lat) ?? SALIDA_DEFAULT.lat,
    lon: toNumber(salidaIn.lon) ?? SALIDA_DEFAULT.lon,
  };
  const paradas = parseParadas(data.paradas);
  if (!paradas.length) {
    const error = new Error("No hay paradas confirmadas para el PDF.");
    error.status = 400;
    throw error;
  }

  return {
    fecha: cleanText(data.fecha) || fechaDeHoy(),
    salida,
    paradas,
    recorrido: parseRecorrido(data.recorrido, salida, paradas),
  };
}

function lonToX(lon, zoom) {
  return ((lon + 180) / 360) * TILE_SIZE * 2 ** zoom;
}

function latToY(lat, zoom) {
  const clamped = Math.max(-85.05112878, Math.min(85.05112878, lat));
  const sin = Math.sin((clamped * Math.PI) / 180);
  return (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * TILE_SIZE * 2 ** zoom;
}

function metersToLat(meters) {
  return meters / 111_320;
}

function metersToLon(meters, lat) {
  const scale = Math.cos((lat * Math.PI) / 180);
  return meters / (111_320 * Math.max(0.2, Math.abs(scale)));
}

function collectBounds(payload) {
  const points = [
    [payload.salida.lat, payload.salida.lon],
    ...payload.paradas.map((parada) => [parada.lat, parada.lon]),
    ...payload.recorrido,
  ];
  let minLat = Infinity;
  let maxLat = -Infinity;
  let minLon = Infinity;
  let maxLon = -Infinity;
  for (const [lat, lon] of points) {
    minLat = Math.min(minLat, lat);
    maxLat = Math.max(maxLat, lat);
    minLon = Math.min(minLon, lon);
    maxLon = Math.max(maxLon, lon);
  }

  const midLat = (minLat + maxLat) / 2;
  const spanLat = Math.max(maxLat - minLat, metersToLat(180));
  const spanLon = Math.max(maxLon - minLon, metersToLon(180, midLat));
  const marginLat = Math.max(metersToLat(140), spanLat * 0.12);
  const marginLon = Math.max(metersToLon(140, midLat), spanLon * 0.12);

  return {
    minLat: minLat - marginLat,
    maxLat: maxLat + marginLat,
    minLon: minLon - marginLon,
    maxLon: maxLon + marginLon,
  };
}

function tileRange(bounds, zoom) {
  const minX = lonToX(bounds.minLon, zoom);
  const maxX = lonToX(bounds.maxLon, zoom);
  const minY = latToY(bounds.maxLat, zoom);
  const maxY = latToY(bounds.minLat, zoom);
  const x0 = Math.floor(minX / TILE_SIZE);
  const x1 = Math.floor((maxX - 1e-9) / TILE_SIZE);
  const y0 = Math.floor(minY / TILE_SIZE);
  const y1 = Math.floor((maxY - 1e-9) / TILE_SIZE);
  const maxIndex = 2 ** zoom - 1;
  return {
    zoom,
    minX,
    maxX,
    minY,
    maxY,
    x0: Math.max(0, x0),
    x1: Math.min(maxIndex, x1),
    y0: Math.max(0, y0),
    y1: Math.min(maxIndex, y1),
  };
}

function chooseZoom(bounds) {
  for (let zoom = 18; zoom >= 14; zoom -= 1) {
    const range = tileRange(bounds, zoom);
    const tiles = (range.x1 - range.x0 + 1) * (range.y1 - range.y0 + 1);
    if (tiles > 0 && tiles <= MAX_TILES) return zoom;
  }
  return 14;
}

function tileCachePath(zoom, x, y) {
  return path.join(TILE_CACHE_DIR, String(zoom), String(x), `${y}.png`);
}

function isPng(buffer) {
  return (
    buffer.length > 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  );
}

async function readCachedTile(zoom, x, y) {
  const file = tileCachePath(zoom, x, y);
  try {
    const stat = await fsp.stat(file);
    if (Date.now() - stat.mtimeMs > TILE_CACHE_MS) return null;
    const buffer = await fsp.readFile(file);
    return isPng(buffer) ? buffer : null;
  } catch (error) {
    return null;
  }
}

async function writeCachedTile(zoom, x, y, buffer) {
  const file = tileCachePath(zoom, x, y);
  await fsp.mkdir(path.dirname(file), { recursive: true });
  await fsp.writeFile(file, buffer);
}

async function downloadTile(zoom, x, y) {
  const cached = await readCachedTile(zoom, x, y);
  if (cached) return cached;

  const url = TILE_URL.replace("{z}", String(zoom))
    .replace("{x}", String(x))
    .replace("{y}", String(y));
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TILE_TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent": USER_AGENT,
        Accept: "image/png,image/*;q=0.8",
      },
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new TileDownloadError(`No se pudo bajar la tesela ${zoom}/${x}/${y}`);
    }
    const buffer = Buffer.from(await response.arrayBuffer());
    if (!isPng(buffer)) {
      throw new TileDownloadError(`La tesela ${zoom}/${x}/${y} no es una imagen válida`);
    }
    await writeCachedTile(zoom, x, y, buffer);
    return buffer;
  } catch (error) {
    if (error instanceof TileDownloadError) throw error;
    throw new TileDownloadError(`No se pudo bajar la tesela ${zoom}/${x}/${y}`);
  } finally {
    clearTimeout(timer);
  }
}

async function downloadTiles(range) {
  const jobs = [];
  for (let x = range.x0; x <= range.x1; x += 1) {
    for (let y = range.y0; y <= range.y1; y += 1) {
      jobs.push({ x, y });
    }
  }
  if (!jobs.length) {
    throw new TileDownloadError("No hay teselas para el recorrido");
  }

  const tiles = new Map();
  const concurrency = 4;
  let index = 0;
  let failed = null;

  async function worker() {
    while (index < jobs.length && !failed) {
      const current = jobs[index];
      index += 1;
      try {
        const buffer = await downloadTile(range.zoom, current.x, current.y);
        tiles.set(`${current.x},${current.y}`, buffer);
      } catch (error) {
        failed = error;
      }
    }
  }

  await Promise.all(Array.from({ length: Math.min(concurrency, jobs.length) }, worker));
  if (failed) throw failed;
  if (tiles.size !== jobs.length) {
    throw new TileDownloadError("Faltan teselas del mapa");
  }
  return tiles;
}

function projectPoint(lat, lon, range, mapBox) {
  const x = lonToX(lon, range.zoom);
  const y = latToY(lat, range.zoom);
  const width = range.maxX - range.minX;
  const height = range.maxY - range.minY;
  return {
    x: mapBox.x + ((x - range.minX) / width) * mapBox.width,
    y: mapBox.y + ((y - range.minY) / height) * mapBox.height,
  };
}

function detalleParada(parada) {
  return [parada.nombre, parada.pieza].filter(Boolean).join(" · ");
}

function drawHeader(doc, payload, page) {
  doc.fillColor("#1c2430").font("Helvetica-Bold").fontSize(16);
  doc.text("Recorrido de reparto · Villa Elisa", page.margin, page.margin, {
    width: page.width - page.margin * 2 - 160,
  });
  doc.font("Helvetica").fontSize(11).fillColor("#5c6775");
  doc.text(`Fecha: ${payload.fecha}`, page.width - page.margin - 160, page.margin + 2, {
    width: 160,
    align: "right",
  });
  doc
    .fontSize(9)
    .text(`Salida: ${payload.salida.nombre || "Correo"}, ${payload.salida.direccion}`, page.margin, page.margin + 20, {
      width: page.width - page.margin * 2,
    });
}

function drawMap(doc, payload, tiles, range, mapBox) {
  doc.save();
  doc.rect(mapBox.x, mapBox.y, mapBox.width, mapBox.height).clip();

  const scaleX = mapBox.width / (range.maxX - range.minX);
  const scaleY = mapBox.height / (range.maxY - range.minY);
  for (let x = range.x0; x <= range.x1; x += 1) {
    for (let y = range.y0; y <= range.y1; y += 1) {
      const buffer = tiles.get(`${x},${y}`);
      const dx = mapBox.x + (x * TILE_SIZE - range.minX) * scaleX;
      const dy = mapBox.y + (y * TILE_SIZE - range.minY) * scaleY;
      doc.image(buffer, dx, dy, {
        width: TILE_SIZE * scaleX,
        height: TILE_SIZE * scaleY,
      });
    }
  }

  if (payload.recorrido.length >= 2) {
    const first = projectPoint(payload.recorrido[0][0], payload.recorrido[0][1], range, mapBox);
    doc.lineJoin("round").lineCap("round").strokeColor("#0f6b4c").lineWidth(3.2).opacity(0.9);
    doc.moveTo(first.x, first.y);
    for (let i = 1; i < payload.recorrido.length; i += 1) {
      const point = projectPoint(payload.recorrido[i][0], payload.recorrido[i][1], range, mapBox);
      doc.lineTo(point.x, point.y);
    }
    doc.stroke();
    doc.opacity(1);
  }

  const salida = projectPoint(payload.salida.lat, payload.salida.lon, range, mapBox);
  doc.circle(salida.x, salida.y, 11).fillAndStroke("#f2c14e", "#1c2430");
  doc.fillColor("#1c2430").font("Helvetica-Bold").fontSize(8);
  doc.text("S", salida.x - 11, salida.y - 4, { width: 22, align: "center" });

  for (const parada of payload.paradas) {
    const point = projectPoint(parada.lat, parada.lon, range, mapBox);
    doc.circle(point.x, point.y, 10).fillAndStroke("#0f6b4c", "#083d2c");
    doc.fillColor("#ffffff").font("Helvetica-Bold").fontSize(parada.numero > 9 ? 8 : 9);
    doc.text(String(parada.numero), point.x - 10, point.y - 4.5, {
      width: 20,
      align: "center",
    });
  }

  doc.restore();

  doc.rect(mapBox.x, mapBox.y, mapBox.width, mapBox.height).strokeColor("#d9d0c1").lineWidth(1).stroke();

  const legend = `${OSM_COPYRIGHT}  ${OSM_COPYRIGHT_URL}`;
  doc.font("Helvetica").fontSize(7).fillColor("#1c2430");
  const legendWidth = Math.min(mapBox.width - 12, doc.widthOfString(legend) + 10);
  const legendX = mapBox.x + mapBox.width - legendWidth - 6;
  const legendY = mapBox.y + mapBox.height - 16;
  doc.save();
  doc.rect(legendX, legendY, legendWidth, 12).fillOpacity(0.88).fill("#fffdf8");
  doc.fillOpacity(1).fillColor("#1c2430").text(legend, legendX + 4, legendY + 2.5, {
    width: legendWidth - 8,
    lineBreak: false,
  });
  doc.restore();
}

function drawStopList(doc, payload, listBox) {
  doc.fillColor("#1c2430").font("Helvetica-Bold").fontSize(12);
  doc.text("Paradas", listBox.x, listBox.y, { width: listBox.width });
  doc.font("Helvetica").fontSize(8).fillColor("#5c6775");
  doc.text("S = salida, correo", listBox.x, listBox.y + 16, { width: listBox.width });

  let y = listBox.y + 34;
  const bottom = listBox.y + listBox.height;
  for (const parada of payload.paradas) {
    const detalle = detalleParada(parada);
    const blockHeight = detalle ? 28 : 18;
    if (y + blockHeight > bottom) break;
    doc.circle(listBox.x + 8, y + 6, 8).fill("#0f6b4c");
    doc.fillColor("#ffffff").font("Helvetica-Bold").fontSize(parada.numero > 9 ? 7 : 8);
    doc.text(String(parada.numero), listBox.x, y + 2, { width: 16, align: "center" });
    doc.fillColor("#1c2430").font("Helvetica-Bold").fontSize(9);
    doc.text(parada.direccion, listBox.x + 22, y, { width: listBox.width - 22 });
    if (detalle) {
      doc.font("Helvetica").fontSize(8).fillColor("#5c6775");
      doc.text(detalle, listBox.x + 22, y + 12, { width: listBox.width - 22 });
    }
    y += blockHeight;
  }
}

function drawFooter(doc, payload, page) {
  doc.font("Helvetica").fontSize(8).fillColor("#5c6775");
  doc.text(
    `${payload.fecha}  ·  ${OSM_COPYRIGHT}  ·  ${OSM_COPYRIGHT_URL}`,
    page.margin,
    page.height - page.margin + 6,
    { width: page.width - page.margin * 2, align: "left" }
  );
}

async function buildPdf(payload) {
  const bounds = collectBounds(payload);
  const zoom = chooseZoom(bounds);
  const range = tileRange(bounds, zoom);
  const tiles = await downloadTiles(range);

  const page = { width: 841.89, height: 595.28, margin: 28 };
  const doc = new PDFDocument({
    size: [page.width, page.height],
    margin: 0,
    info: {
      Title: `Recorrido Villa Elisa ${payload.fecha}`,
      Author: "Reparto Villa Elisa",
    },
  });

  const chunks = [];
  doc.on("data", (chunk) => chunks.push(chunk));
  const done = new Promise((resolve, reject) => {
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
  });

  drawHeader(doc, payload, page);

  const mapBox = {
    x: page.margin,
    y: 62,
    width: 560,
    height: 490,
  };
  const listBox = {
    x: mapBox.x + mapBox.width + 16,
    y: 62,
    width: page.width - page.margin - (mapBox.x + mapBox.width + 16),
    height: 490,
  };

  drawMap(doc, payload, tiles, range, mapBox);
  drawStopList(doc, payload, listBox);
  drawFooter(doc, payload, page);
  doc.end();
  return done;
}

function safePublicPath(urlPath) {
  const decoded = decodeURIComponent((urlPath || "/").split("?")[0]);
  const relative = decoded === "/" ? "/index.html" : decoded;
  const resolved = path.normalize(path.join(PUBLIC_DIR, relative));
  if (!resolved.startsWith(PUBLIC_DIR)) return null;
  return resolved;
}

async function serveStatic(req, res) {
  const filePath = safePublicPath(req.url);
  if (!filePath) {
    sendJson(res, 400, { error: "bad_request", message: "Ruta inválida" });
    return;
  }
  try {
    const stat = await fsp.stat(filePath);
    if (!stat.isFile()) {
      sendJson(res, 404, { error: "not_found", message: "No encontrado" });
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      "Content-Type": MIME[ext] || "application/octet-stream",
      "Content-Length": stat.size,
    });
    fs.createReadStream(filePath).pipe(res);
  } catch (error) {
    sendJson(res, 404, { error: "not_found", message: "No encontrado" });
  }
}

async function handlePdf(req, res) {
  try {
    const body = await readBody(req);
    const payload = parsePayload(body);
    const pdf = await buildPdf(payload);
    res.writeHead(200, {
      "Content-Type": "application/pdf",
      "Content-Length": pdf.length,
      "Content-Disposition": 'inline; filename="recorrido-villa-elisa.pdf"',
      "Cache-Control": "no-store",
    });
    res.end(pdf);
  } catch (error) {
    if (error instanceof TileDownloadError || error.code === "tile_download_failed") {
      sendJson(res, 502, {
        error: "tile_download_failed",
        message: "No se pudo bajar una parte del mapa. El PDF no se generó.",
      });
      return;
    }
    const status = error.status || 500;
    sendJson(res, status, {
      error: status === 400 ? "bad_request" : "pdf_failed",
      message: error.message || "No se pudo generar el PDF.",
    });
  }
}

const server = http.createServer(async (req, res) => {
  const url = req.url || "/";
  if (req.method === "POST" && url.split("?")[0] === "/api/pdf") {
    await handlePdf(req, res);
    return;
  }
  if (req.method === "GET" || req.method === "HEAD") {
    await serveStatic(req, res);
    return;
  }
  sendJson(res, 405, { error: "method_not_allowed", message: "Método no permitido" });
});

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`Reparto Villa Elisa en http://127.0.0.1:${PORT}`);
  });
}

module.exports = {
  server,
  parsePayload,
  collectBounds,
  chooseZoom,
  tileRange,
  TileDownloadError,
};
