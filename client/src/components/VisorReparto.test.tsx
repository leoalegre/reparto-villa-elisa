import { afterEach, expect, it, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { VisorReparto } from "./VisorReparto";
import { repartos, type Resumen } from "../api/repartos";
import { ApiError } from "../api/core";
import { descargar } from "../services/repartos";
vi.mock("../services/repartos", () => ({ descargar: vi.fn() }));
vi.mock("pdfjs-dist/legacy/build/pdf.mjs", () => ({
  GlobalWorkerOptions: {},
  getDocument: () => {
    throw Error("Fallo de lectura");
  },
}));
const row: Resumen = {
  id: 15,
  fecha: "2026-11-21",
  estado: "LISTO",
  referencia: "Prueba",
  cantidadParadas: 18,
  cantidadPedidos: 20,
  version: 4,
  segundos: 15,
  metros: 15,
};
function abrir() {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
  const client = new QueryClient();
  const close = vi.fn();
  render(
    <QueryClientProvider client={client}>
      <VisorReparto row={row} close={close} />
    </QueryClientProvider>,
  );
  return close;
}
afterEach(() => {
  vi.restoreAllMocks();
  vi.clearAllMocks();
  vi.unstubAllGlobals();
});
it("conserva la descarga del archivo original aunque falle la vista y no repite la solicitud", async () => {
  const file = new Blob(["%PDF"], { type: "application/pdf" });
  const get = vi.spyOn(repartos, "pdf").mockResolvedValue(file);
  const close = abrir();
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "No se pudo mostrar",
  );
  expect(descargar).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Descargar" }));
  expect(descargar).toHaveBeenCalledWith(file, row);
  expect(get).toHaveBeenCalledTimes(1);
  fireEvent.keyDown(document, { key: "Escape" });
  expect(close).toHaveBeenCalledTimes(1);
});
it("rechaza una versión desactualizada sin ofrecer un archivo previo", async () => {
  vi.spyOn(repartos, "pdf").mockRejectedValue(new ApiError("Cambió", 409));
  abrir();
  expect(await screen.findByRole("alert")).toHaveTextContent("Volvé a abrirlo");
  expect(screen.queryByRole("button", { name: "Descargar" })).toBeNull();
});
it("permite reintentar si falló la conexión", async () => {
  const get = vi
    .spyOn(repartos, "pdf")
    .mockRejectedValue(new Error("Error de red"));
  abrir();
  fireEvent.click(await screen.findByRole("button", { name: "Reintentar" }));
  await waitFor(() => expect(get).toHaveBeenCalledTimes(2));
});
