import {
  grants as repartoGrants,
  repartoColumns,
  viewId,
} from "../schemas/repartos.js";
import { Prisma } from "@prisma/client";
import { prisma as db } from "../lib/prisma.js";
import {
  ValidationError,
  ForbiddenError,
  NotFoundError,
} from "../utils/AppError.js";
import { hashClave, validarClaveNoComprometida } from "./authService.js";
import {
  schemas,
  kinds,
  catalog,
  actions,
  type Kind,
  type Query,
  type Columns,
} from "../schemas/admin.js";
import type { SessionUser } from "../middleware/session.js";

const fields = {
  id: true,
  nombre: true,
  usuario: true,
  email: true,
  idEstado: true,
  idRol: true,
  estado: { select: { nombre: true } },
  rol: { select: { nombre: true } },
} as const;
const order = { orderBy: { orden: "asc" } } as const;
export async function list(k: Kind, q: Query) {
  const where = { nombre: { contains: q.q } };
  const args = {
    where,
    skip: q.offset,
    take: q.limit,
    orderBy: [{ nombre: q.dir }, { id: "asc" as const }],
  };
  switch (k) {
    case "usuarios": {
      const [rows, total] = await db.$transaction([
        db.usuario.findMany({ ...args, select: fields }),
        db.usuario.count({ where }),
      ]);
      return {
        rows: rows.map((u) => ({
          ...u,
          rol: u.rol.nombre,
          estado: u.estado.nombre,
        })),
        total,
      };
    }
    case "roles": {
      const [rows, total] = await db.$transaction([
        db.rol.findMany({
          ...args,
          include: { _count: { select: { rolFunciones: true } } },
        }),
        db.rol.count({ where }),
      ]);
      return {
        rows: rows.map((r) => ({
          id: r.id,
          nombre: r.nombre,
          cantidad: r._count.rolFunciones,
        })),
        total,
      };
    }
    case "modulos": {
      const [rows, total] = await db.$transaction([
        db.modulo.findMany(args),
        db.modulo.count({ where }),
      ]);
      return { rows, total };
    }
    case "funciones": {
      const [rows, total] = await db.$transaction([
        db.moduloFuncion.findMany({ ...args, include: { modulo: true } }),
        db.moduloFuncion.count({ where }),
      ]);
      return {
        rows: rows.map((f) => ({ ...f, modulo: f.modulo.nombre })),
        total,
      };
    }
    case "vistas": {
      const [rows, total] = await db.$transaction([
        db.vista.findMany({
          ...args,
          include: { _count: { select: { columnas: true } } },
        }),
        db.vista.count({ where }),
      ]);
      return {
        rows: rows.map((v) => ({
          id: v.id,
          nombre: v.nombre,
          cantidad: v._count.columnas,
        })),
        total,
      };
    }
  }
}
export async function detail(k: Kind, id: number) {
  const where = { id };
  switch (k) {
    case "usuarios":
      return db.usuario.findUnique({ where, select: fields });
    case "modulos":
      return db.modulo.findUnique({ where });
    case "funciones":
      return db.moduloFuncion.findUnique({ where });
    case "roles": {
      const role = await db.rol.findUnique({
        where,
        include: { rolFunciones: true },
      });
      return (
        role && {
          id,
          nombre: role.nombre,
          permisos: role.rolFunciones.map((f) => f.idFuncion),
        }
      );
    }
    case "vistas":
      return db.vista.findUnique({ where, include: { columnas: order } });
  }
}
export async function options(k: Kind) {
  if (k === "usuarios")
    return {
      roles: await db.rol.findMany(),
      estados: await db.usuariosEstado.findMany(),
    };
  if (k === "roles")
    return { funciones: await db.moduloFuncion.findMany(order) };
  if (k === "funciones") return { modulos: await db.modulo.findMany() };
  return {};
}
const reserved = (code: string) =>
  repartoGrants.includes(code) ||
  kinds.some((k) => actions.some((a) => code === k + "." + a));
async function checkRole(actor: SessionUser, id: number) {
  if (actor.idRol === 1) return;
  const grants = await db.rolFuncion.findMany({
    where: { idRol: id },
    include: { funcion: true },
  });
  if (
    id === 1 ||
    grants.some((g) => !actor.codigosPermiso?.includes(g.funcion.codigo))
  )
    throw new ForbiddenError();
}
async function protect(
  k: Kind,
  id: number,
  actor: SessionUser,
  deleting = false,
) {
  if (k === "usuarios") {
    const u = await db.usuario.findUniqueOrThrow({ where: { id } });
    await checkRole(actor, u.idRol);
    if (deleting && (id === actor.id || id === 1)) throw new ForbiddenError();
  }
  if (k === "roles") {
    await checkRole(actor, id);
    if (id === 1 || actor.idRol === id) throw new ForbiddenError();
  }
  if (
    (k === "modulos" && id === 1) ||
    (k === "vistas" && deleting && id <= viewId)
  )
    throw new ForbiddenError();
  if (
    k === "funciones" &&
    reserved(
      (await db.moduloFuncion.findUniqueOrThrow({ where: { id } })).codigo,
    )
  )
    throw new ForbiddenError();
}
async function sync(
  tx: Prisma.TransactionClient,
  idVista: number,
  cols: Columns,
) {
  await tx.vistaColumna.deleteMany({
    where: { idVista, codigo: { notIn: cols.map((c) => c.codigo) } },
  });
  for (const [orden, c] of cols.entries()) {
    const data = { ...c, orden };
    await tx.vistaColumna.upsert({
      where: { idVista_codigo: { idVista, codigo: c.codigo } },
      update: data,
      create: { ...data, idVista },
    });
  }
}
export async function save(
  k: Kind,
  id: number | undefined,
  input: unknown,
  actor: SessionUser,
) {
  if (id) await protect(k, id, actor);
  const where = { id };
  switch (k) {
    case "usuarios": {
      const { clave, ...d } = schemas.usuarios.parse(input);
      await checkRole(actor, d.idRol);
      if (id === 1 && (d.idRol !== 1 || d.idEstado !== 1))
        throw new ForbiddenError();
      if (clave) await validarClaveNoComprometida(clave);
      const data = { ...d, email: d.email || null };
      const hash = clave ? await hashClave(clave) : undefined;
      if (id)
        return db.usuario.update({
          where,
          data: {
            ...data,
            clave: hash,
            recuperacionesClave: { deleteMany: { usado: false } },
          },
          select: { id: true },
        });
      if (!hash) throw new ValidationError();
      return db.usuario.create({
        data: { ...data, clave: hash },
        select: { id: true },
      });
    }
    case "roles": {
      const { nombre, permisos } = schemas.roles.parse(input);
      const grants = await db.moduloFuncion.findMany({
        where: { id: { in: permisos } },
      });
      if (
        grants.length !== permisos.length ||
        (actor.idRol !== 1 &&
          grants.some((g) => !actor.codigosPermiso?.includes(g.codigo)))
      )
        throw new ForbiddenError();
      const read = await db.moduloFuncion.findUniqueOrThrow({
        where: { codigo: "repartos.leer" },
      });
      if (!permisos.includes(read.id)) permisos.push(read.id);
      const create = permisos.map((idFuncion) => ({ idFuncion }));
      return id
        ? db.rol.update({
            where,
            data: { nombre, rolFunciones: { deleteMany: {}, create } },
          })
        : db.rol.create({ data: { nombre, rolFunciones: { create } } });
    }
    case "modulos": {
      const data = schemas.modulos.parse(input);
      return id
        ? db.modulo.update({ where, data })
        : db.modulo.create({ data });
    }
    case "funciones": {
      const data = schemas.funciones.parse(input);
      if (reserved(data.codigo)) throw new ForbiddenError();
      if (id) {
        const old = await db.moduloFuncion.findUniqueOrThrow({ where });
        if (old.codigo !== data.codigo)
          throw new ValidationError("El código es permanente.");
        return db.moduloFuncion.update({ where, data });
      }
      return db.moduloFuncion.create({
        data: { ...data, orden: 100, rolFuncion: { create: { idRol: 1 } } },
      });
    }
    case "vistas": {
      const { nombre, columnas } = schemas.vistas.parse(input);
      if (id && id <= viewId) {
        const keys = Object.keys(
          id === viewId ? repartoColumns : catalog[kinds[id - 1]],
        );
        if (
          keys.length !== columnas.length ||
          columnas.some((c) => !keys.includes(c.codigo))
        )
          throw new ValidationError(
            "Conservá los códigos de la vista del sistema.",
          );
      }
      return db.$transaction(async (tx) => {
        const v = id
          ? await tx.vista.update({ where, data: { nombre } })
          : await tx.vista.create({ data: { nombre } });
        await sync(tx, v.id, columnas);
        return v;
      });
    }
  }
}
export async function remove(k: Kind, id: number, actor: SessionUser) {
  await protect(k, id, actor, true);
  const where = { id };
  switch (k) {
    case "usuarios":
      return db.usuario.delete({ where, select: { id: true } });
    case "roles":
      return db.rol.delete({ where });
    case "modulos":
      if (await db.moduloFuncion.count({ where: { idModulo: id } }))
        throw new ValidationError("El módulo tiene funciones.");
      return db.modulo.delete({ where });
    case "funciones":
      return db.moduloFuncion.delete({ where });
    case "vistas":
      return db.vista.delete({ where });
  }
}
export async function columns(idUsuario: number, idVista: number) {
  const cols = await db.vistaColumna.findMany({
    where: { idVista },
    ...order,
    include: { usuariosColumnas: { where: { idUsuario } } },
  });
  if (!cols.length) throw new NotFoundError();
  const result = cols
    .map(({ usuariosColumnas: [pref], ...c }) => ({
      ...c,
      mostrar: pref?.mostrar ?? c.mostrar,
      orden: pref?.orden ?? c.orden,
    }))
    .sort((a, b) => a.orden - b.orden);
  if (!result.some((c) => c.mostrar)) result[0].mostrar = true;
  return result;
}
export async function preferences(
  idUsuario: number,
  idVista: number,
  rows: { id: number; mostrar: boolean }[],
) {
  const cols = await columns(idUsuario, idVista);
  if (
    rows.length !== cols.length ||
    cols.some((c) => !rows.some((r) => r.id === c.id))
  )
    throw new ValidationError();
  await db.$transaction([
    db.usuariosVistasColumna.deleteMany({ where: { idUsuario, idVista } }),
    db.usuariosVistasColumna.createMany({
      data: rows.map((r, orden) => ({
        idUsuario,
        idVista,
        idVistaColumna: r.id,
        nombre: cols.find((c) => c.id === r.id)!.nombre,
        mostrar: r.mostrar,
        orden,
        ancho: 0,
      })),
    }),
  ]);
}
