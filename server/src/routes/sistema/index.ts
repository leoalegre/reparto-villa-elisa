import { Router } from "express";
import { repartos } from "./repartos.js";
import { Prisma } from "@prisma/client";
import { asyncHandler as wrap } from "../../middleware/asyncHandler.js";
import { requireAuth, requirePermiso } from "../../middleware/session.js";
import { validateBody, validateQuery } from "../../middleware/validate.js";
import { ValidationError, NotFoundError } from "../../utils/AppError.js";
import {
  kinds,
  query,
  prefs,
  schemas,
  createUser,
  type Query,
} from "../../schemas/admin.js";
import * as svc from "../../services/adminService.js";
import { logAudit } from "../../lib/auditLog.js";
function key(s: string) {
  if (!/^[1-9]\d{0,9}$/.test(s) || Number(s) > 2147483647)
    throw new ValidationError();
  return Number(s);
}
export const sistemaRouter = Router();
sistemaRouter.use(requireAuth);
sistemaRouter.use("/repartos", repartos);
for (const [i, k] of kinds.entries()) {
  const base = "/" + k;
  const read = requirePermiso(k + ".leer");
  sistemaRouter.get(
    base,
    read,
    validateQuery(query),
    wrap(async (req, res) => {
      res.json(await svc.list(k, req.query as unknown as Query));
    }),
  );
  sistemaRouter.get(
    base + "/opciones",
    read,
    wrap(async (_req, res) => {
      res.json(await svc.options(k));
    }),
  );
  sistemaRouter.get(
    base + "/columnas",
    read,
    wrap(async (req, res) => {
      res.json(await svc.columns(req.session.user!.id, i + 1));
    }),
  );
  sistemaRouter.put(
    base + "/columnas",
    read,
    validateBody(prefs),
    wrap(async (req, res) => {
      await svc.preferences(req.session.user!.id, i + 1, req.body);
      res.sendStatus(204);
    }),
  );
  sistemaRouter.get(
    base + "/:id",
    read,
    wrap(async (req, res) => {
      const row = await svc.detail(k, key(req.params.id));
      if (!row) throw new NotFoundError();
      res.json(row);
    }),
  );
  for (const action of ["crear", "editar", "eliminar"]) {
    const method =
      action === "crear" ? "post" : action === "editar" ? "put" : "delete";
    const validators =
      action === "eliminar"
        ? []
        : [
            validateBody(
              k === "usuarios" && action === "crear" ? createUser : schemas[k],
            ),
          ];
    sistemaRouter[method](
      base + (method === "post" ? "" : "/:id"),
      read,
      requirePermiso(k + "." + action),
      ...validators,
      wrap(async (req, res) => {
        const user = req.session.user!;
        try {
          const row =
            method === "delete"
              ? await svc.remove(k, key(req.params.id), user)
              : await svc.save(
                  k,
                  method === "post" ? undefined : key(req.params.id),
                  req.body,
                  user,
                );
          logAudit("sistema", user.id, k + "/" + row.id, { action });
          res.status(method === "post" ? 201 : 200).json({ id: row.id });
        } catch (e) {
          if (e instanceof Prisma.PrismaClientKnownRequestError) {
            if (e.code === "P2025") throw new NotFoundError();
            if (e.code === "P2002")
              throw new ValidationError("Ese registro ya existe.");
            if (e.code === "P2003")
              throw new ValidationError("Revisá los registros relacionados.");
          }
          throw e;
        }
      }),
    );
  }
}
