/**
 * Carga server/.env aunque node se ejecute con cwd distinto (típico en VM / IIS).
 * Debe importarse antes que ./config.js u otros módulos que lean process.env.
 */
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

const __dir = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dir, "..", ".env") });
dotenv.config();
