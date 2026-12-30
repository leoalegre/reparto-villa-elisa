import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
const dotenv = createRequire(
  new URL("../server/package.json", import.meta.url),
)("dotenv");
const cfg = JSON.parse(readFileSync("proyecto.json"));
const env = {
  ...dotenv.parse(readFileSync("server/.env", "utf8")),
  ...process.env,
};
const api = spawn(
  process.execPath,
  ["node_modules/tsx/dist/cli.mjs", "watch", "src/index.ts"],
  { cwd: "server", stdio: "inherit", env },
);
const client = spawn(process.execPath, ["node_modules/vite/bin/vite.js"], {
  cwd: "client",
  stdio: "inherit",
  env: {
    ...process.env,
    VITE_APP_NAME: cfg.display,
    PORT: env.PORT,
    VITE_PORT: env.VITE_PORT,
  },
});
for (const child of [api, client])
  child.on("exit", (code) => {
    for (const c of [api, client]) if (c !== child) c.kill();
    process.exitCode = code || 0;
  });
