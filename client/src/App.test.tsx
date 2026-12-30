import { afterEach, it, expect, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ConfirmProvider } from "./components/ConfirmDialog";
import { ToastProvider } from "./components/Toast";
import App from "./App";

afterEach(() => vi.unstubAllGlobals());
function openPage(path: string, permissions: string[]) {
  vi.stubGlobal("matchMedia", () => ({
    matches: false,
    addEventListener() {},
    removeEventListener() {},
  }));
  vi.stubGlobal("fetch", async (url: string) => {
    const data = url.endsWith("/me")
      ? {
          user: {
            id: 1,
            nombre: "Ana",
            usuario: "ana",
            rolNombre: "Equipo",
            codigosPermiso: permissions,
          },
        }
      : url.endsWith("/opciones")
        ? {
            roles: [{ id: 1, nombre: "Equipo" }],
            estados: [{ id: 1, nombre: "Activo" }],
          }
        : url.endsWith("/columnas")
          ? [{ id: 1, nombre: "Nombre", codigo: "nombre", mostrar: true }]
          : { rows: [{ id: 3, nombre: "Carla" }], total: 1 };
    return new Response(JSON.stringify(data));
  });
  const router = createMemoryRouter([{ path: "*", element: <App /> }], {
    initialEntries: [path],
  });
  render(
    <QueryClientProvider client={new QueryClient()}>
      <ToastProvider>
        <ConfirmProvider>
          <RouterProvider router={router} />
        </ConfirmProvider>
      </ToastProvider>
    </QueryClientProvider>,
  );
}
it("deniega acceso por URL si falta lectura", async () => {
  openPage("/sistema/usuarios", []);
  expect(
    await screen.findByText(/Sin permiso para acceder/),
  ).toBeInTheDocument();
});
it("omite altas y ediciones con permiso de lectura", async () => {
  openPage("/sistema/usuarios", ["usuarios.leer"]);
  expect(await screen.findByText("Carla")).toBeInTheDocument();
  expect(screen.queryByText(/Nuevo/)).toBeNull();
  expect(screen.queryByText("Editar")).toBeNull();
});
it("abre la ficha de alta sin catálogos operativos", async () => {
  openPage("/sistema/usuarios", ["usuarios.leer", "usuarios.crear"]);
  fireEvent.click(await screen.findByText(/Nuevo/));
  expect(await screen.findByText("Guardar")).toBeInTheDocument();
  expect(screen.getByText("Activo")).toBeInTheDocument();
  expect(screen.getByText("Guardar").closest("form")).not.toHaveTextContent(
    /sucursal|cuentas permitidas/i,
  );
});
