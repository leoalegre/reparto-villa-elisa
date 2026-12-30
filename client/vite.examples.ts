import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";
import { router } from "../ejemplos/modulo-completo/route.ts";
const client = process.cwd();
export default defineConfig({
  root: resolve(client, "../ejemplos"),
  plugins: [
    react(),
    {
      name: "demo",
      configureServer(server) {
        server.middlewares.use("/demo/documentos", (req, res) => {
          const chunks: Buffer[] = [];
          req.on("data", (chunk) => chunks.push(chunk));
          req.on("end", () => {
            try {
              const result = router(
                req.method || "GET",
                req.url || "/",
                JSON.parse(Buffer.concat(chunks).toString() || "null"),
              );
              res.setHeader("Content-Type", "application/json");
              res.end(JSON.stringify(result));
            } catch {
              res.statusCode = 400;
              res.end("Datos inválidos");
            }
          });
        });
      },
    },
  ],
  resolve: {
    alias: {
      "@shared": resolve(client, "../shared"),
      ...Object.fromEntries(
        [
          "react",
          "react-dom",
          "react-router-dom",
          "@tanstack/react-query",
          "zod",
        ].map((n) => [n, resolve(client, "node_modules", n)]),
      ),
    },
  },
  server: {
    host: "127.0.0.1",
    port: 5290,
    fs: {
      allow: [resolve(client, "..")],
      deny: ["**/.env*", "**/.git/**", "**/server/**"],
    },
  },
  test: { include: ["**/*.test.ts"] },
  build: { outDir: "dist" },
});
