import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const args = new Set(process.argv.slice(2));
const npmCmd = process.execPath;
const buildOnly = args.has("--build-only");
const typecheckOnly = args.has("--typecheck-only");
const skipClient = args.has("--skip-client");
const skipServer = args.has("--skip-server");

const steps = [
  !skipServer &&
    (typecheckOnly
      ? { label: "server typecheck", cwd: "server", script: "typecheck" }
      : { label: "server build", cwd: "server", script: "build" }),
  !skipServer &&
    !buildOnly &&
    !typecheckOnly && { label: "server test", cwd: "server", script: "test" },
  !skipClient &&
    (typecheckOnly
      ? { label: "client typecheck", cwd: "client", script: "typecheck" }
      : { label: "client build", cwd: "client", script: "build" }),
  !skipClient &&
    !buildOnly &&
    !typecheckOnly && { label: "client test", cwd: "client", script: "test" },
].filter(Boolean);

let failed = false;

for (const step of steps) {
  console.log(`\n==> ${step.label}`);
  const result = spawnSync(
    npmCmd,
    [process.env.npm_execpath, "run", step.script],
    {
      cwd: fileURLToPath(new URL(`../${step.cwd}/`, import.meta.url)),
      stdio: "inherit",
      shell: false,
    },
  );

  if (result.error) {
    failed = true;
    console.error(
      `\n[verify] ${step.label} no pudo ejecutarse: ${result.error.code ?? result.error.message}`,
    );
    if (result.error.code === "EPERM") {
      console.error(
        "[verify] El entorno bloqueo la creacion de subprocesos. Proba fuera del sandbox o usa 'npm run verify:build' / 'npm run verify:typecheck'.",
      );
    }
    continue;
  }

  if (result.status !== 0) {
    failed = true;
  }
}

if (failed) {
  process.exitCode = 1;
} else {
  console.log("\n[verify] Todos los checks terminaron OK.");
}
