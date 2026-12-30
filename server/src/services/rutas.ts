import { Worker } from "node:worker_threads";
import { z } from "zod";
import { AppError } from "../utils/AppError.js";
import type { Punto } from "../schemas/repartos.js";
import { accesoVial, distancia, salida } from "./cartografia.js";

const point = z.tuple([z.number(), z.number()]);
const waypoint = z.object({ location: point, name: z.string().optional() });
const unavailable = () =>
  new AppError(
    "Motor de rutas no disponible. El borrador está guardado. Reintentá en unos minutos.",
    503,
  );
async function osrm(
  service: string,
  coords: Punto[],
  params: string,
  signal: AbortSignal,
) {
  const url =
    (process.env.OSRM_URL || "http://127.0.0.1:5017") +
    "/" +
    service +
    "/v1/driving/" +
    coords.map((p) => p.join(",")).join(";") +
    "?" +
    params;
  try {
    const res = await fetch(url, { signal });
    if (res.status === 400)
      throw new AppError(
        "No hay conexión vial entre todas las paradas. Revisá los puntos.",
        422,
      );
    if (!res.ok) throw unavailable();
    return await res.json();
  } catch (e) {
    if (e instanceof AppError) throw e;
    throw unavailable();
  }
}
let ocupado = false;
async function optimizar(matriz: (number | null)[][], limite: number) {
  const worker = new Worker(new URL("./orden.mjs", import.meta.url), {
    workerData: { matriz, limite },
  });
  try {
    return await new Promise<{ orden: number[]; metodo: string }>(
      (resolve, reject) => {
        const timer = setTimeout(() => reject(unavailable()), 6000);
        worker.once("message", (value) => {
          clearTimeout(timer);
          resolve(value);
        });
        worker.once("error", () => {
          clearTimeout(timer);
          reject(unavailable());
        });
      },
    );
  } finally {
    await worker.terminate();
  }
}
export async function calcularRuta(
  puertas: Punto[],
  domicilios: string[] = [],
) {
  if (ocupado)
    throw new AppError(
      "Hay otro recorrido en cálculo. Reintentá en unos segundos.",
      503,
    );
  ocupado = true;
  try {
    const signal = AbortSignal.timeout(24000);
    const puntos = puertas.map((p, i) =>
      i === 0
        ? accesoVial(p, salida)
        : domicilios[i - 1]
          ? accesoVial(p, domicilios[i - 1])
          : p,
    );
    const n = puntos.length;
    const table = z
      .object({
        durations: z
          .array(z.array(z.number().nonnegative().nullable()).length(n))
          .length(n),
        sources: z.array(waypoint).length(n),
      })
      .safeParse(await osrm("table", puntos, "annotations=duration", signal));
    if (!table.success) throw unavailable();
    const far = table.data.sources.findIndex(
      (s, i) =>
        distancia(s.location, puertas[i]) > 85 ||
        (puntos[i] !== puertas[i] && distancia(s.location, puntos[i]) > 6),
    );
    if (far !== -1)
      throw new AppError(
        "Revisá el acceso vial de " +
          (far ? "la parada " + far : "la sucursal") +
          ". El punto debe quedar a menos de 85 m y conectado a la calle indicada.",
        422,
      );
    const limite = Math.min(20, Number(process.env.REPARTO_EXACTO_HASTA || 20));
    const { orden, metodo } = await optimizar(
      table.data.durations,
      limite,
    ).catch(() => optimizar(table.data.durations, 0));
    if (orden.length !== n - 1 || new Set(orden).size !== n - 1)
      throw new AppError(
        "No se encontró una ruta continua. Revisá los accesos.",
        422,
      );
    const ruta = [puntos[0], ...orden.map((i) => puntos[i])];
    const trazo = z
      .object({
        routes: z
          .array(
            z.object({
              distance: z.number(),
              duration: z.number(),
              legs: z.array(z.unknown()).length(n - 1),
              geometry: z.object({ coordinates: z.array(point).min(2) }),
            }),
          )
          .min(1),
        waypoints: z.array(waypoint).length(n),
      })
      .safeParse(
        await osrm(
          "route",
          ruta,
          "overview=full&geometries=geojson&continue_straight=false",
          signal,
        ),
      );
    if (!trazo.success) throw unavailable();
    const r = trazo.data.routes[0];
    if (
      trazo.data.waypoints.some((w, i) => {
        const idx = i === 0 ? 0 : orden[i - 1];
        return (
          distancia(w.location, puertas[idx]) > 85 ||
          distancia(w.location, table.data.sources[idx].location) > 6
        );
      })
    )
      throw new AppError(
        "Verificá la distancia entre las puertas y los accesos viales.",
        422,
      );
    return {
      orden,
      metodo,
      metros: Math.round(r.distance),
      segundos: Math.round(r.duration),
      recorrido: r.geometry.coordinates,
      viales: trazo.data.waypoints.slice(1).map((w) => w.location),
    };
  } finally {
    ocupado = false;
  }
}
