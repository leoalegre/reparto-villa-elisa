import { afterEach, it, expect, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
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
it("pliega el menú sin perder los accesos autorizados ni cambiar la navegación móvil", async () => {
  openPage("/sistema/usuarios", ["usuarios.leer", "roles.leer"]);
  const toggle = await screen.findByRole("button", { name: "Plegar menú" });
  const rail = within(screen.getByRole("navigation", { name: "Principal" }));
  expect(toggle).toHaveAttribute("aria-expanded", "true");
  expect(rail.getByText("Sistema")).toBeInTheDocument();
  fireEvent.click(toggle);
  expect(toggle).toHaveAccessibleName("Desplegar menú");
  expect(toggle).toHaveAttribute("aria-expanded", "false");
  expect(rail.queryByRole("heading")).toBeNull();
  expect(rail.queryByRole("link", { name: "Permisos" })).toBeNull();
  const users = rail.getByRole("link", { name: "Usuarios" });
  expect(users).toHaveAttribute("aria-current", "page");
  expect(users).toHaveTextContent(/^$/);
  fireEvent.focus(users);
  expect(screen.getByRole("tooltip")).toHaveTextContent("Usuarios");
  fireEvent.keyDown(users, { key: "Escape" });
  expect(screen.queryByRole("tooltip")).toBeNull();
  const mobile = within(
    screen.getByRole("navigation", { name: "Navegación móvil" }),
  );
  expect(mobile.getByText("Sistema")).toBeInTheDocument();
  const roles = rail.getByRole("link", { name: "Roles" });
  fireEvent.click(roles);
  expect(roles).toHaveAttribute("aria-current", "page");
  expect(toggle).toHaveAttribute("aria-expanded", "false");
  fireEvent.click(toggle);
  expect(rail.getByText("Roles")).toBeInTheDocument();
  expect(toggle).toHaveAttribute("aria-expanded", "true");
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
