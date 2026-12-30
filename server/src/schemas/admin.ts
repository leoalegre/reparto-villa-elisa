import { z } from "zod";
export const catalog = {
  usuarios: {
    nombre: "Nombre",
    usuario: "Usuario",
    email: "Correo",
    rol: "Rol",
    estado: "Estado",
  },
  roles: { nombre: "Nombre", cantidad: "Permisos" },
  modulos: { nombre: "Nombre" },
  funciones: { nombre: "Nombre", codigo: "Código", modulo: "Módulo" },
  vistas: { nombre: "Nombre", cantidad: "Columnas" },
} as const;
export type Kind = keyof typeof catalog;
export const kinds = Object.keys(catalog) as Kind[];
export const actions = ["leer", "crear", "editar", "eliminar"];
const nombre = z.string().trim().min(1).max(100);
const id = z.number().int().positive();
const codigo = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z][a-z0-9_.-]{0,49}$/);
const clave = z
  .string()
  .min(8)
  .regex(/[0-9]/)
  .regex(/[a-zA-Z]/)
  .refine((s) => Buffer.byteLength(s) <= 72);
const usuario = z.object({
  nombre,
  usuario: nombre,
  email: z.union([z.email().max(150), z.literal("")]).optional(),
  idRol: id,
  idEstado: z.union([z.literal(1), z.literal(2)]),
});
export const schemas = {
  usuarios: usuario.extend({ clave: clave.optional() }),
  roles: z.object({ nombre, permisos: z.array(id) }),
  modulos: z.object({ nombre }),
  funciones: z.object({ nombre, codigo, idModulo: id }),
  vistas: z.object({
    nombre,
    columnas: z
      .array(z.object({ nombre, codigo, mostrar: z.boolean() }))
      .min(1)
      .refine(
        (a) =>
          new Set(a.map((c) => c.codigo)).size === a.length &&
          new Set(a.map((c) => c.nombre.toLowerCase())).size === a.length &&
          a.some((c) => c.mostrar),
        "Revisá los códigos, nombres y columnas visibles",
      ),
  }),
};
export const createUser = usuario.extend({ clave });
export const prefs = z
  .array(z.object({ id, mostrar: z.boolean() }))
  .min(1)
  .refine((a) => a.some((c) => c.mostrar));
export const query = z.object({
  q: z.string().trim().max(100).default(""),
  offset: z.coerce.number().int().nonnegative().default(0),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  dir: z.enum(["asc", "desc"]).default("asc"),
});
export type Query = z.infer<typeof query>;
export type Columns = z.infer<typeof schemas.vistas>["columnas"];
