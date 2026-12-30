import { spawnSync } from "node:child_process";
import { cpSync, readFileSync, mkdirSync, writeFileSync } from "node:fs";
const cfg = JSON.parse(readFileSync("proyecto.json"));
const dest = "_deploy/" + cfg.display + "-" + Date.now();
for (const cwd of ["client", "server"]) {
  const r = spawnSync(
    process.execPath,
    [process.env.npm_execpath, "run", "build"],
    {
      cwd,
      shell: false,
      stdio: "inherit",
      env: {
        ...process.env,
        VITE_BASE_PATH: "/" + cfg.display + "/",
        VITE_APP_NAME: cfg.display,
      },
    },
  );
  if (r.status !== 0) process.exit(1);
}
mkdirSync(dest, { recursive: true });
for (const f of [
  "server/package.json",
  "server/package-lock.json",
  "server/prisma",
  "server/dist",
  "server/cartografia",
  "deploy/compose.yaml",
  "deploy/CARTOGRAFIA.md",
  "deploy/preparar-red.sh",
  "deploy/villa.osm.pbf",
  "client/dist",
  "deploy/README.md",
  "proyecto.json",
])
  cpSync(f, dest + "/" + f, {
    recursive: true,
    filter: (x) =>
      !x.endsWith(".map") &&
      !x.endsWith(".d.ts") &&
      !x.endsWith(".test.js") &&
      !x.endsWith("seed.ts"),
  });
cpSync("client/src/components/logo.svg", dest + "/server/assets/logo.svg");
cpSync("server/assets/fonts", dest + "/server/assets/fonts", {
  recursive: true,
});
const example = readFileSync("server/.env.example", "utf8")
  .replace(/^ADMIN_PASSWORD=.*$/m, "")
  .replace(/^FRONT_URL=.*$/m, "FRONT_URL=https://example.org/" + cfg.display)
  .replace(/^CORS_ORIGIN=.*$/m, "CORS_ORIGIN=https://example.org");
writeFileSync(
  dest + "/server/.env.example",
  example + "\nNODE_ENV=production\nBASE_PATH=/" + cfg.display + "\n",
);
console.log(dest);
