import { createRequire } from "module";
import path from "path";
import { fileURLToPath } from "url";
import { Router } from "express";
import { authRouter } from "./auth.js";
import { sistemaRouter } from "./sistema/index.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { checkDbConnection } from "../lib/prisma.js";
import { ERR_NO_ENCONTRADO } from "../utils/errores.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const pkg = require(path.join(__dirname, "..", "..", "package.json")) as { version?: string };

export const apiRouter = Router();

// Evitar que navegador o proxy cacheen respuestas API (listados, etc.).
apiRouter.use((_req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  next();
});

apiRouter.use("/auth", authRouter);
apiRouter.use("/sistema", sistemaRouter);

apiRouter.get("/health", asyncHandler(async (_req, res) => {
  const dbOk = await checkDbConnection();
  const status = dbOk ? 200 : 503;
  res.status(status).json({
    status: dbOk ? "ok" : "degraded",
    db: dbOk ? "connected" : "unreachable",
    version: pkg.version ?? "1.0.0",
    timestamp: new Date().toISOString(),
    uptime: Math.floor(process.uptime()),
  });
}));

apiRouter.use((_req, res) => {
  res.status(404).json({ error: ERR_NO_ENCONTRADO });
});
