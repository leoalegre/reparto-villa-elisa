import { useState } from "react";
import { Link } from "react-router-dom";
import { useDocuments } from "../modulo-completo/hooks";
import { cents } from "../modulo-completo/schema";
import { DataTable } from "../../client/src/components/ui/DataTable";
import { HistorialSummariesBar } from "../../client/src/components/ui/HistorialSummariesBar";
import { useServerPagination } from "../../client/src/lib/hooks/useServerPagination";
import type { PageSize } from "../../client/src/lib/hooks/usePagination";
import { exportTable } from "../../client/src/services/exportTable";
import { Columns } from "../../client/src/features/vistas/Columns";
import type { Col } from "../../client/src/api/admin";
const defaults = { q: "", desde: "", hasta: "", persona: "", dir: "desc" };
const columns = ["id", "fecha", "referencia", "responsable", "total"].map(
  (codigo) => ({ codigo, nombre: codigo, mostrar: true }),
);
export default function List() {
  const [filters, set] = useState<typeof defaults>(
    () =>
      JSON.parse(sessionStorage.getItem("demo.filters") || "null") ?? defaults,
  );
  const [cols, update] = useState<Col[]>(
    () => JSON.parse(sessionStorage.getItem("demo.cols") || "null") ?? columns,
  );
  const [page, setPage] = useState(1),
    [pageSize, setPageSize] = useState<PageSize>(10);
  function change(v: Partial<typeof filters>) {
    const f = { ...filters, ...v };
    set(f);
    setPage(1);
    sessionStorage.setItem("demo.filters", JSON.stringify(f));
  }
  const { result, all } = useDocuments(
    new URLSearchParams({
      ...filters,
      offset: String((page - 1) * pageSize),
      limit: String(pageSize),
    }),
  );
  const data = result.data,
    items = (data?.rows ?? []).map((d) => ({
      ...d,
      total: (cents(d) / 100).toFixed(2),
    }));
  const pagination = useServerPagination({
    items,
    total: data?.total ?? 0,
    page,
    setPage,
    pageSize,
    setPageSize,
  });
  const [write, grant] = useState(true);
  return (
    <section className="wb-panel">
      <div className="wb-row">
        <h1>Documentos</h1>
        <label>
          <input
            type="checkbox"
            checked={write}
            onChange={() => grant(!write)}
          />
          Simular edición
        </label>
        {write && (
          <Link className="wb-primary" to="/documento/nuevo">
            + Nuevo
          </Link>
        )}
      </div>
      <div className="wb-row">
        <input
          type="search"
          placeholder="Buscar"
          value={filters.q}
          onChange={(e) => change({ q: e.target.value })}
        />
        <select
          value={filters.persona}
          onChange={(e) => change({ persona: e.target.value })}
        >
          <option value="">Todos</option>
          <option>Ana</option>
          <option>Luis</option>
        </select>
        {(["desde", "hasta"] as const).map((k) => (
          <label key={k}>
            {k}{" "}
            <input
              type="date"
              value={filters[k]}
              onChange={(e) => change({ [k]: e.target.value })}
            />
          </label>
        ))}
        <button onClick={() => change(defaults)}>Limpiar</button>
        {(["PDF", "Excel"] as const).map((f) => (
          <button
            key={f}
            onClick={async () =>
              exportTable(
                (await all()).map((d) => ({
                  Referencia: d.referencia,
                  Fecha: d.fecha,
                  Responsable: d.responsable,
                  Total: (cents(d) / 100).toFixed(2),
                })),
                "Documentos",
                f,
              )
            }
          >
            {f}
          </button>
        ))}
      </div>
      <details>
        <summary>Columnas</summary>
        <Columns
          items={cols}
          update={(v) => {
            if (v.some((c) => c.mostrar)) {
              update(v);
              sessionStorage.setItem("demo.cols", JSON.stringify(v));
            }
          }}
        />
      </details>
      {result.isPending ? (
        "Cargando…"
      ) : result.error ? (
        "Error de consulta"
      ) : !items.length ? (
        "Sin documentos"
      ) : (
        <DataTable
          data={items}
          rowKey="id"
          pagination={pagination}
          columns={cols
            .filter((c) => c.mostrar)
            .map((c) => ({
              key: c.codigo,
              label: c.nombre,
              sortKey: c.codigo === "id" ? "id" : undefined,
            }))}
          getSortDir={(k) =>
            k === "id" ? (filters.dir === "asc" ? "asc" : "desc") : null
          }
          onSort={() => change({ dir: filters.dir === "asc" ? "desc" : "asc" })}
          summaryBar={
            <HistorialSummariesBar
              items={[
                {
                  label: "Total filtrado",
                  value: ((data?.sum ?? 0) / 100).toFixed(2),
                },
              ]}
            />
          }
          renderActions={(r) => (
            <Link to={"/documento/" + r.id + (write ? "" : "?ver")}>
              {write ? "Editar" : "Ver"}
            </Link>
          )}
        />
      )}
    </section>
  );
}
