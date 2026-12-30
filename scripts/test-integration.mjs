import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { parseEnv } from "node:util";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { setTimeout as wait } from "node:timers/promises";
import { resolve } from "node:path";

import { createServer } from "node:net";
let message = "";
const smtp = createServer((socket) => {
  socket.setEncoding("utf8");
  socket.write("220 localhost ESMTP\r\n");
  let body = false,
    buf = "";
  socket.on("data", (d) => {
    buf += d;
    while (buf.includes("\r\n")) {
      const i = buf.indexOf("\r\n"),
        line = buf.slice(0, i);
      buf = buf.slice(i + 2);
      if (body && line !== ".") {
        message += line + "\r\n";
        continue;
      }
      if (line === ".") body = false;
      if (line.startsWith("EHLO"))
        socket.write("250-localhost\r\n250 AUTH PLAIN\r\n");
      else if (line.startsWith("AUTH")) socket.write("235 OK\r\n");
      else if (line === "DATA") {
        body = true;
        message = "";
        socket.write("354 send\r\n");
      } else if (line === "QUIT") socket.end("221 bye\r\n");
      else socket.write("250 OK\r\n");
    }
  });
});
await new Promise((r) => smtp.listen(0, "127.0.0.1", r));

if (
  process.argv.length !== 4 ||
  process.argv
    .slice(2)
    .some(
      (dir) => !/[\\/]WebBaseChecks[a-f0-9]{8}[\\/]WebEnsayo[AB]$/.test(dir),
    )
) {
  smtp.close();
  throw Error("Usar test-integration.ps1 en una carpeta de prueba temporal");
}
const apps = [];
try {
  for (const folder of process.argv.slice(2)) {
    const env = parseEnv(readFileSync(resolve(folder, "server/.env"), "utf8"));
    if (new URL(env.DATABASE_URL).hostname !== "127.0.0.1")
      throw Error("Solo una base de prueba local");
    const cfg = JSON.parse(readFileSync(resolve(folder, "proyecto.json")));
    const url = "http://localhost:" + cfg.api + "/" + cfg.display;
    const child = spawn(process.execPath, ["dist/index.js"], {
      cwd: resolve(folder, "server"),
      env: {
        ...process.env,
        ...env,
        BASE_PATH: "/" + cfg.display,
        NODE_ENV: "production",
        SMTP_HOST: "127.0.0.1",
        SMTP_PORT: String(smtp.address().port),
        SMTP_USER: "test@example.org",
        SMTP_PASS: "ficticia",
        SMTP_FROM: "test@example.org",
      },
      stdio: ["ignore", "pipe", "pipe"],
    });
    let log = "";
    for (const stream of [child.stdout, child.stderr])
      stream.on("data", (d) => {
        log += d;
      });
    async function call(
      path,
      method = "GET",
      body,
      cookie = "",
      expected = 200,
    ) {
      const res = await fetch(url + "/api/" + path, {
        method,
        headers: {
          origin: env.CORS_ORIGIN,
          "content-type": "application/json",
          cookie,
        },
        body: body ? JSON.stringify(body) : undefined,
      });
      const json = await res.json().catch(() => null);
      assert.equal(
        res.status,
        expected,
        method + " " + path + " " + res.status + " " + (json?.error ?? ""),
      );
      return {
        data: json,
        cookie: res.headers.get("set-cookie")?.split(";")[0],
      };
    }
    const app = { child, env, call, cfg };
    apps.push(app);
    for (let i = 0; i < 60; i++) {
      try {
        if ((await call("health")).data.db === "connected") break;
      } catch {
        if (i === 59 || child.exitCode !== null)
          throw Error(
            "Arranque fallido: " +
              log.slice(-650).replace(/mysql:\/\/\S+/g, "[url]"),
          );
      }
      await wait(250);
    }
    const html = await (await fetch(url + "/")).text();
    assert.ok(
      html.includes("<title>" + cfg.display + "</title>") &&
        html.includes("/" + cfg.display + "/assets/"),
      "HTML subruta",
    );
    await call("sistema/usuarios", "GET", null, "", 401);
    const { cookie } = await call("auth/login", "POST", {
      usuario: "admin",
      clave: env.ADMIN_PASSWORD,
    });
    assert.ok(cookie.startsWith(cfg.compact + ".sid="));
    app.cookie = cookie;
    const admin = async (path, method = "GET", body, expected) =>
      (await call("sistema/" + path, method, body, cookie, expected)).data;
    assert.equal((await admin("usuarios")).total, 1);
    const funciones = await admin("funciones?limit=100");
    assert.equal(funciones.total, 24);
    for (const codigo of ["leer", "crear", "editar", "anular"])
      assert.ok(funciones.rows.some((f) => f.codigo === "repartos." + codigo));
    assert.equal((await admin("vistas")).total, 6);
    const cols = await admin("usuarios/columnas");
    cols.reverse();
    cols[0].mostrar = false;
    await admin("usuarios/columnas", "PUT", cols, 204);
    assert.equal((await admin("usuarios/columnas"))[0].mostrar, false);
    const fn = funciones.rows.find((r) => r.codigo === "usuarios.leer");
    const role = await admin(
      "roles",
      "POST",
      { nombre: "Lectura", permisos: [fn.id] },
      201,
    );
    const clave = randomBytes(16).toString("hex") + "Ab1";
    const data = {
      nombre: "Prueba",
      email: "lector@example.org",
      idRol: role.id,
      idEstado: 1,
      usuario: "lector" + cfg.compact,
    };
    const user = await admin("usuarios", "POST", { ...data, clave }, 201);
    const login = await call("auth/login", "POST", {
      usuario: data.usuario,
      clave,
    });
    await call("sistema/usuarios", "GET", null, login.cookie);
    await call("sistema/roles", "GET", null, login.cookie, 403);
    await call("sistema/repartos", "GET", null, login.cookie);
    await call("sistema/repartos", "POST", {}, login.cookie, 403);
    await call("sistema/usuarios", "PUT", {}, login.cookie, 404);
    await call(
      "sistema/usuarios/" + user.id,
      "PUT",
      { ...data, idRol: 1 },
      login.cookie,
      403,
    );

    await call("auth/recuperar-solicitar", "POST", { usuario: data.usuario });
    const token = message
      .replace(/=\r\n/g, "")
      .replace(/=3D/g, "=")
      .match(/token=([0-9a-f]{64})/)?.[1];
    assert.ok(token, "No llegó correo al buzón simulado");
    const claveNueva = randomBytes(18).toString("hex") + "Bb4";
    await call("auth/recuperar-resetear", "POST", { token, claveNueva });
    await call(
      "auth/recuperar-resetear",
      "POST",
      { token, claveNueva },
      "",
      400,
    );
    await call("auth/login", "POST", { usuario: data.usuario, clave }, "", 401);
    await call("auth/login", "POST", {
      usuario: data.usuario,
      clave: claveNueva,
    });
    console.log("Recuperación SMTP simulada y token de un solo uso OK");
    await admin("usuarios/" + user.id, "PUT", { ...data, idEstado: 2 });
    await call("auth/me", "GET", null, login.cookie, 401);
    await call("sistema/usuarios", "GET", null, login.cookie, 401);
    await admin("ventas", "GET", null, 404);
    console.log(
      cfg.display,
      "OK: subruta, sesión, vistas, rol limitado, usuario inactivo",
    );
  }
  assert.equal(apps.length, 2);
  const [a, b] = apps;
  assert.ok(
    a.env.SESSION_SECRET !== b.env.SESSION_SECRET &&
      a.env.DATABASE_URL !== b.env.DATABASE_URL &&
      a.env.SESSION_COOKIE_NAME !== b.env.SESSION_COOKIE_NAME,
  );
  await b.call("sistema/usuarios", "GET", null, a.cookie, 401);
  await b.call(
    "sistema/usuarios",
    "GET",
    null,
    b.cfg.compact + ".sid=" + a.cookie.split("=").slice(1).join("="),
    401,
  );
  assert.equal(
    (await b.call("sistema/usuarios?q=Prueba", "GET", null, b.cookie)).data
      .rows[0].usuario,
    "lector" + b.cfg.compact,
  );
  for (const { call, cookie } of apps) {
    await call("auth/logout", "POST", {}, cookie);
    await call("sistema/usuarios", "GET", null, cookie, 401);
  }
  console.log("Aislamiento y cierre OK");
} finally {
  smtp.close();
  for (const { child } of apps) child.kill();
}
