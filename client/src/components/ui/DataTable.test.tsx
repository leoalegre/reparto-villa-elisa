import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";
import { DataTable } from "./DataTable";

type Row = {
  id: number;
  nombre: string;
};

describe("DataTable", () => {
  const columns = [{ key: "nombre", label: "Nombre", sortKey: "nombre" }];
  const data: Row[] = [{ id: 1, nombre: "Uno" }];

  test("en celular representa la tarjeta y conserva una sola acción por registro", () => {
    vi.stubGlobal("matchMedia", () => ({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
    try {
      const abrir = vi.fn();
      render(
        <DataTable<Row>
          columns={columns}
          data={data}
          rowKey="id"
          renderCard={(r) => (
            <button onClick={() => abrir(r.id)}>{r.nombre}</button>
          )}
        />,
      );
      expect(screen.queryByRole("table")).toBeNull();
      fireEvent.click(screen.getByRole("button", { name: "Uno" }));
      expect(abrir).toHaveBeenCalledWith(1);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  test("no aparenta ordenar ni llama onSort cuando no recibe handler", () => {
    render(<DataTable<Row> columns={columns} data={data} rowKey="id" />);

    const header = screen.getByRole("columnheader", { name: "Nombre" });
    expect(header).not.toHaveClass("sortable-th");

    fireEvent.click(header);
  });

  test("ordena cuando recibe onSort real", () => {
    const onSort = vi.fn();

    render(
      <DataTable<Row>
        columns={columns}
        data={data}
        rowKey="id"
        onSort={onSort}
        getSortDir={() => null}
      />,
    );

    const header = screen.getByRole("columnheader", { name: "Nombre" });
    expect(header).toHaveClass("sortable-th");

    fireEvent.click(header);

    expect(onSort).toHaveBeenCalledTimes(1);
    expect(onSort).toHaveBeenCalledWith("nombre");
  });
});
