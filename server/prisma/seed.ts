import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { catalog, kinds, actions } from "../src/schemas/admin.js";
import { grants, repartoColumns, viewId } from "../src/schemas/repartos.js";
const db = new PrismaClient();
async function seed() {
  const password = process.env.ADMIN_PASSWORD;
  const exists = await db.usuario.findUnique({ where: { id: 1 } });
  if (
    !exists &&
    (!password || password.length < 12 || Buffer.byteLength(password) > 72)
  )
    throw Error("Definí ADMIN_PASSWORD de 12 a 72 bytes antes de instalar");
  if (!exists && (await db.usuario.count()))
    throw Error("La instalación requiere una base nueva.");
  const clave = exists ? "" : bcrypt.hashSync(password!, 12);
  await db.$transaction(async (tx) => {
    for (const [id, nombre] of [
      [1, "Activo"],
      [2, "Inactivo"],
    ] as const)
      await tx.usuariosEstado.upsert({
        where: { id },
        update: {},
        create: { id, nombre },
      });
    await tx.rol.upsert({
      where: { id: 1 },
      update: {},
      create: { id: 1, nombre: "Administrador" },
    });
    await tx.modulo.upsert({
      where: { id: 1 },
      update: {},
      create: { id: 1, nombre: "Sistema" },
    });
    let orden = 0;
    for (const [i, kind] of kinds.entries()) {
      for (const action of actions) {
        const codigo = kind + "." + action;
        const fn = await tx.moduloFuncion.upsert({
          where: { codigo },
          update: {},
          create: {
            codigo,
            nombre: action + " " + kind,
            orden: ++orden,
            idModulo: 1,
          },
        });
        const key = { idRol: 1, idFuncion: fn.id };
        await tx.rolFuncion.upsert({
          where: { idRol_idFuncion: key },
          update: {},
          create: key,
        });
      }
      const columnas = Object.entries(catalog[kind]).map(
        ([codigo, nombre], orden) => ({ codigo, nombre, orden, mostrar: true }),
      );
      await tx.vista.upsert({
        where: { id: i + 1 },
        update: {},
        create: { id: i + 1, nombre: kind, columnas: { create: columnas } },
      });
    }
    const vista = await tx.vista.upsert({
      where: { id: viewId },
      update: {},
      create: {
        id: viewId,
        nombre: "Repartos",
        columnas: {
          create: Object.entries(repartoColumns).map(
            ([codigo, nombre], orden) => ({
              codigo,
              nombre,
              orden,
              mostrar: true,
            }),
          ),
        },
      },
      include: { columnas: true },
    });
    if (
      Object.keys(repartoColumns).some(
        (k) => !vista.columnas.some((c) => c.codigo === k),
      )
    )
      throw Error("Vista 6 ocupada. Revisar antes de instalar Repartos.");
    const modulo =
      (await tx.modulo.findFirst({ where: { nombre: "Repartos" } })) ??
      (await tx.modulo.create({ data: { nombre: "Repartos" } }));
    // Un nombre de rol ya usado no debe conceder permisos de escritura.
    const instalado = await tx.moduloFuncion.findUnique({
      where: { codigo: "repartos.leer" },
    });
    const nombreOperador = "Operador de reparto";
    if (
      !instalado &&
      (await tx.rol.findFirst({ where: { nombre: nombreOperador } }))
    )
      throw Error(
        "Ya existe el rol Operador de reparto. Revisá el nombre antes de instalar.",
      );
    const operativo = instalado
      ? null
      : await tx.rol.create({ data: { nombre: nombreOperador } });
    const roles = await tx.rol.findMany({ select: { id: true } });
    for (const codigo of grants) {
      const fn = await tx.moduloFuncion.upsert({
        where: { codigo },
        update: {},
        create: {
          idModulo: modulo.id,
          codigo,
          nombre: codigo.split(".")[1] + " repartos",
          orden: ++orden,
        },
      });
      if (fn.idModulo !== modulo.id)
        throw Error("Conflicto de permisos de reparto");
      await tx.rolFuncion.createMany({
        skipDuplicates: true,
        data: roles
          .filter(
            (r) =>
              codigo === "repartos.leer" ||
              r.id === 1 ||
              r.id === operativo?.id,
          )
          .map((r) => ({ idRol: r.id, idFuncion: fn.id })),
      });
    }
    if (!exists)
      await tx.usuario.create({
        data: {
          id: 1,
          usuario: "admin",
          nombre: "Administrador",
          idRol: 1,
          idEstado: 1,
          clave,
        },
      });
  });
}
seed().finally(() => db.$disconnect());
