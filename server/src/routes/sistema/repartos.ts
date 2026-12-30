import { Router, type Request } from "express";
import { requirePermiso, requirePermisoAny } from "../../middleware/session.js";
import { asyncHandler as wrap } from "../../middleware/asyncHandler.js";
import { validateBody, validateQuery } from "../../middleware/validate.js";
import {
  ficha,
  filtros,
  rows,
  version,
  viewId,
  type Filtros,
} from "../../schemas/repartos.js";
import { prefs } from "../../schemas/admin.js";
import { columns, preferences } from "../../services/adminService.js";
import { mapaId, plano, origen, salida } from "../../services/cartografia.js";
import * as svc from "../../services/repartos.js";
import { generarPdf } from "../../services/repartoPdf.js";
import { ValidationError } from "../../utils/AppError.js";
import { logAudit } from "../../lib/auditLog.js";

export const repartos = Router();
const actor = (req: Request) => req.session.user!.id;
function id(req: Request) {
  const value = req.params.id;
  if (!/^[1-9]\d{0,9}$/.test(value) || +value > 2147483647)
    throw new ValidationError();
  return +value;
}
function audit(
  req: Request,
  row: { id: number; version: number },
  action: string,
) {
  logAudit("sistema", actor(req), "repartos/" + row.id, {
    action,
    version: row.version,
  });
  return row;
}
const editar = requirePermiso("repartos.editar");
repartos.use(requirePermiso("repartos.leer"));
repartos.get(
  "/",
  validateQuery(filtros),
  wrap(async (req, res) =>
    res.json(await svc.listar(req.query as unknown as Filtros)),
  ),
);
repartos.get(
  "/columnas",
  wrap(async (req, res) => res.json(await columns(actor(req), viewId))),
);
repartos.put(
  "/columnas",
  validateBody(prefs),
  wrap(async (req, res) => {
    await preferences(actor(req), viewId, req.body);
    res.sendStatus(204);
  }),
);
repartos.get(
  "/mapa",
  wrap(async (_req, res) => {
    const { vias, limite } = plano();
    res.json({ vias, limite, origen, salida, mapaId });
  }),
);
repartos.post(
  "/ubicar",
  requirePermisoAny(["repartos.crear", "repartos.editar"]),
  validateBody(rows),
  wrap(async (req, res) => {
    res.json((await svc.agrupar(req.body)).grupos);
  }),
);
repartos.get(
  "/:id",
  wrap(async (req, res) => res.json(await svc.detalle(id(req)))),
);
repartos.post(
  "/",
  requirePermiso("repartos.crear"),
  validateBody(ficha),
  wrap(async (req, res) => {
    res
      .status(201)
      .json(audit(req, await svc.guardar(null, req.body, actor(req)), "crear"));
  }),
);
repartos.put(
  "/:id",
  editar,
  validateBody(ficha),
  wrap(async (req, res) => {
    res.json(
      audit(req, await svc.guardar(id(req), req.body, actor(req)), "editar"),
    );
  }),
);
repartos.post(
  "/:id/calcular",
  editar,
  validateBody(version),
  wrap(async (req, res) => {
    res.json(
      audit(req, await svc.calcular(id(req), req.body.version), "calcular"),
    );
  }),
);
repartos.post(
  "/:id/anular",
  requirePermiso("repartos.anular"),
  validateBody(version),
  wrap(async (req, res) => {
    res.json(
      audit(
        req,
        await svc.anular(id(req), req.body.version, actor(req)),
        "anular",
      ),
    );
  }),
);
repartos.get(
  "/:id/pdf",
  validateQuery(version),
  wrap(async (req, res) => {
    const r = await svc.paraPdf(id(req), Number(req.query.version));
    const bytes = await generarPdf(r);
    audit(req, r, "pdf");
    res
      .type("application/pdf")
      .attachment(
        "reparto-" + r.fecha.toISOString().slice(0, 10) + "-" + r.id + ".pdf",
      )
      .send(bytes);
  }),
);
