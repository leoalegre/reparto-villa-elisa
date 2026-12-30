import { randomUUID } from "node:crypto";
import { Prisma } from "@prisma/client";
import { prisma as db } from "../lib/prisma.js";
import { AppError, NotFoundError, ValidationError } from "../utils/AppError.js";
import type { Ficha, Filtros, Punto } from "../schemas/repartos.js";
import { dentro, direccion, mapaId, origen, distancia } from "./cartografia.js";
import { calcularRuta } from "./rutas.js";

const conflict = () =>
  new AppError(
    "El reparto cambió o fue anulado. Volvé a abrirlo antes de continuar.",
    409,
  );
const changed = () =>
  new AppError(
    "Otra persona actualizó esta puerta. Volvé a ubicarla antes de corregirla.",
    409,
  );
type Pedido = Ficha["pedidos"][number];
type Grupo = {
  clave: string;
  acceso: string;
  punto: Punto | null;
  ubicacion: string;
  revision: number;
  actual?: Punto;
  pedidos: (Pedido & { fila: number })[];
};
type Store = Pick<Prisma.TransactionClient, "domicilioVerificado">;

export async function agrupar(pedidos: Pedido[], store: Store = db) {
  const groups = new Map<string, Grupo>();
  for (const [i, p] of pedidos.entries()) {
    const rec = direccion(p.direccion, p.acceso);
    const key = rec.clave || "#" + i;
    let g = groups.get(key);
    if (!g) {
      g = { ...rec, acceso: p.acceso, revision: 0, pedidos: [] };
      groups.set(key, g);
    }
    if (!p.confirmada && p.punto && g.ubicacion !== "CONFIRMADA") {
      g.punto = p.punto;
      g.ubicacion = dentro(p.punto) ? "APROXIMADA" : "EXTERIOR";
      g.revision = p.revision;
    }
    if (p.confirmada && p.punto) {
      if (!dentro(p.punto))
        throw new ValidationError(
          "Fila " + (i + 1) + ": el punto está fuera de Villa Elisa.",
        );
      if (
        g.ubicacion === "CONFIRMADA" &&
        g.punto &&
        distancia(g.punto, p.punto) > 1
      )
        throw new ValidationError(
          "La misma puerta tiene dos ubicaciones. Diferenciá los accesos o corregí los puntos.",
        );
      g.punto = p.punto;
      g.ubicacion = "CONFIRMADA";
      g.revision = p.revision;
    }
    g.pedidos.push({ ...p, fila: i + 1 });
  }
  const claves = [...groups.values()].map((g) => g.clave).filter(Boolean);
  const list = claves.length
    ? await store.domicilioVerificado.findMany({
        where: { clave: { in: claves } },
      })
    : [];
  const conocidas = new Map(list.map((d) => [d.clave, d]));
  for (const g of groups.values()) {
    const prev = conocidas.get(g.clave);
    if (!prev) continue;
    const point = prev.punto as Punto;
    g.actual = point;
    if (g.ubicacion === "CONFIRMADA") {
      if (distancia(point, g.punto!) > 0.1 && prev.revision !== g.revision)
        throw changed();
    } else if (!g.pedidos.some((p) => p.punto) && dentro(point)) {
      g.punto = point;
      g.ubicacion = "CONFIRMADA";
    }
    g.revision = prev.revision;
  }
  return { grupos: [...groups.values()], conocidas };
}

const include = {
  paradas: { include: { pedidos: { orderBy: { fila: "asc" as const } } } },
};
async function get(id: number) {
  const r = await db.reparto.findUnique({ where: { id }, include });
  if (!r) throw new NotFoundError();
  r.paradas.sort((a, b) =>
    a.orden && b.orden
      ? a.orden - b.orden
      : a.pedidos[0].fila - b.pedidos[0].fila,
  );
  return r;
}
export type Registro = Awaited<ReturnType<typeof get>>;
export async function detalle(id: number) {
  const r = await get(id);
  const claves = r.paradas.map((p) => p.clave).filter(Boolean);
  const puertas = await db.domicilioVerificado.findMany({
    where: { clave: { in: claves } },
  });
  const rev = new Map(puertas.map((p) => [p.clave, p]));
  return {
    ...r,
    fecha: r.fecha.toISOString().slice(0, 10),
    paradas: r.paradas.map((p) => {
      const actual = rev.get(p.clave);
      return {
        ...p,
        revision: actual?.revision ?? 0,
        actual: actual?.punto ?? null,
      };
    }),
  };
}
export async function listar(f: Filtros) {
  const where: Prisma.RepartoWhereInput = {
    estado: f.estado,
    referencia: { contains: f.q },
    fecha: {
      gte: f.desde ? new Date(f.desde) : undefined,
      lte: f.hasta ? new Date(f.hasta) : undefined,
    },
  };
  const [rows, stats] = await db.$transaction([
    db.reparto.findMany({
      where,
      orderBy: [{ fecha: f.dir }, { id: f.dir }],
      skip: f.offset,
      take: f.limit,
      select: {
        id: true,
        fecha: true,
        referencia: true,
        version: true,
        estado: true,
        cantidadPedidos: true,
        cantidadParadas: true,
        metros: true,
        segundos: true,
      },
    }),
    db.reparto.aggregate({
      where,
      _count: true,
      _sum: { cantidadPedidos: true, cantidadParadas: true },
    }),
  ]);
  return {
    rows: rows.map((r) => ({
      ...r,
      fecha: r.fecha.toISOString().slice(0, 10),
    })),
    total: stats._count,
    sumas: stats._sum,
  };
}

function coincide(p: Registro["paradas"][number], g: Grupo) {
  return (
    p.clave === g.clave &&
    p.punto &&
    g.punto &&
    g.ubicacion === "CONFIRMADA" &&
    distancia(p.punto as Punto, g.punto) < 0.1
  );
}
export async function guardar(id: number | null, f: Ficha, actor: number) {
  const old = id ? await get(id) : null;
  if ((old?.version ?? 0) !== f.version || old?.estado === "ANULADO")
    throw conflict();
  try {
    const repartoId = await db.$transaction(async (tx) => {
      const { grupos, conocidas } = await agrupar(f.pedidos, tx);
      const crear: Prisma.DomicilioVerificadoCreateManyInput[] = [];
      const corregir: Grupo[] = [];
      for (const g of grupos) {
        if (!g.clave || !g.punto || g.ubicacion !== "CONFIRMADA") continue;
        const prev = conocidas.get(g.clave);
        if (!prev)
          crear.push({ clave: g.clave, punto: g.punto, usuarioId: actor });
        else if (
          distancia(prev.punto as Punto, g.punto) > 0.1 &&
          !old?.paradas.some((p) => coincide(p, g))
        )
          corregir.push(g);
      }
      if (crear.length)
        await tx.domicilioVerificado.createMany({ data: crear });
      if (corregir.length) {
        // Un único UPDATE con comprobación optimista por puerta.
        const cases = Prisma.join(
          corregir.map(
            (g) =>
              Prisma.sql`WHEN clave=${g.clave} THEN JSON_ARRAY(${g.punto![0]},${g.punto![1]})`,
          ),
          " ",
        );
        const keys = Prisma.join(
          corregir.map(
            (g) => Prisma.sql`(clave=${g.clave} AND revision=${g.revision})`,
          ),
          " OR ",
        );
        const n =
          await tx.$executeRaw`UPDATE domiciliosverificados SET punto=CASE ${cases} END, usuarioId=${actor}, revision=revision+1, actualizado=NOW(3) WHERE ${keys}`;
        if (n !== corregir.length) throw changed();
      }
      const used = new Set<string>();
      const matches = grupos.map((g) => {
        const p = old?.paradas.find((p) => !used.has(p.id) && coincide(p, g));
        if (p) used.add(p.id);
        return p;
      });
      const conservar =
        old?.estado === "LISTO" &&
        old.paradas.length === grupos.length &&
        matches.every(Boolean);
      const data = {
        fecha: new Date(f.fecha),
        referencia: f.referencia,
        cantidadPedidos: f.pedidos.length,
        cantidadParadas: grupos.length,
      };
      let key = id;
      if (key) {
        const saved = await tx.reparto.updateMany({
          where: { id: key, version: f.version, estado: { not: "ANULADO" } },
          data: {
            ...data,
            version: { increment: 1 },
            ...(conservar
              ? {}
              : {
                  estado: "BORRADOR",
                  recorrido: Prisma.DbNull,
                  metros: null,
                  segundos: null,
                  metodo: null,
                  mapa: mapaId,
                  origen,
                }),
          },
        });
        if (!saved.count) throw conflict();
        await tx.repartoParada.deleteMany({ where: { repartoId: key } });
      } else
        key = (
          await tx.reparto.create({
            data: { ...data, mapa: mapaId, origen, creadorId: actor },
          })
        ).id;
      const paradas = grupos.map((g, i) => ({
        id: matches[i]?.id ?? randomUUID(),
        repartoId: key!,
        acceso: g.acceso,
        clave: g.clave,
        punto: g.punto ?? Prisma.DbNull,
        ubicacion: g.ubicacion,
        orden: conservar ? matches[i]!.orden : null,
        vial: conservar ? (matches[i]!.vial as Punto) : Prisma.DbNull,
      }));
      await tx.repartoParada.createMany({ data: paradas });
      await tx.repartoPedido.createMany({
        data: grupos.flatMap((g, i) =>
          g.pedidos.map(({ numero, cliente, direccion, original, fila }) => ({
            paradaId: paradas[i].id,
            numero,
            cliente,
            direccion,
            original: original || direccion,
            fila,
          })),
        ),
      });
      return key;
    });
    return detalle(repartoId);
  } catch (e) {
    if (
      e instanceof Prisma.PrismaClientKnownRequestError &&
      ["P2002", "P2034"].includes(e.code)
    )
      throw changed();
    throw e;
  }
}

function validar(r: Registro, version: number) {
  if (r.version !== version || r.estado === "ANULADO") throw conflict();
  if (
    !r.paradas.length ||
    r.paradas.length !== r.cantidadParadas ||
    r.paradas.reduce((n, p) => n + p.pedidos.length, 0) !== r.cantidadPedidos ||
    r.paradas.some(
      (p) =>
        !p.pedidos.length ||
        p.ubicacion !== "CONFIRMADA" ||
        !p.punto ||
        !dentro(p.punto as Punto),
    )
  )
    throw new ValidationError(
      "Confirmá todas las ubicaciones dentro de Villa Elisa.",
    );
}
export async function calcular(id: number, version: number) {
  const r = await get(id);
  validar(r, version);
  const { orden, viales, ...result } = await calcularRuta(
    [origen, ...r.paradas.map((p) => p.punto as Punto)],
    r.paradas.map((p) => p.pedidos[0].direccion),
  );
  await db.$transaction(async (tx) => {
    const saved = await tx.reparto.updateMany({
      where: { id, version },
      data: {
        ...result,
        mapa: mapaId,
        origen,
        estado: "LISTO",
        version: { increment: 1 },
      },
    });
    if (!saved.count) throw conflict();
    await tx.repartoParada.updateMany({
      where: { repartoId: id },
      data: { orden: null },
    });
    const indices = Prisma.join(
      orden.map(
        (pos, i) => Prisma.sql`WHEN id=${r.paradas[pos - 1].id} THEN ${i + 1}`,
      ),
      " ",
    );
    const accesos = Prisma.join(
      orden.map(
        (pos, i) =>
          Prisma.sql`WHEN id=${r.paradas[pos - 1].id} THEN JSON_ARRAY(${viales[i][0]},${viales[i][1]})`,
      ),
      " ",
    );
    await tx.$executeRaw`UPDATE repartosparadas SET orden=CASE ${indices} END, vial=CASE ${accesos} END WHERE repartoId=${id}`;
  });
  return detalle(id);
}
export async function anular(id: number, version: number, actor: number) {
  const r = await db.reparto.updateMany({
    where: { id, version, estado: { not: "ANULADO" } },
    data: {
      estado: "ANULADO",
      anuladoEn: new Date(),
      anuladoPor: actor,
      version: { increment: 1 },
    },
  });
  if (!r.count) throw conflict();
  return { id, version: version + 1 };
}
export async function paraPdf(id: number, version: number) {
  const r = await get(id);
  validar(r, version);
  if (
    r.estado !== "LISTO" ||
    !r.recorrido ||
    r.paradas.some((p, i) => p.orden !== i + 1)
  )
    throw new AppError("Primero calculá el recorrido.", 409);
  return r;
}
