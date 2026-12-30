import { FileText, FileSpreadsheet } from "lucide-react";
import { PageHeader } from "../components/ui/PageHeader";
import { Button } from "../components/ui/Button";
import { useLocation } from "react-router-dom";
import type { Row } from "../api/admin";
import { SearchInput } from "../components/ui/SearchInput";
import {
  IcoPlus,
  IcoColumns,
  IcoPencil,
  IcoTrash,
  IcoSave,
} from "../components/Icons";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useList } from "../lib/hooks/useAdmin";
import { resources, type Resource } from "../components/LayoutMenu";
import { DataTable } from "../components/ui/DataTable";
import { useUser } from "../contexts/UserContext";
import { Modal } from "../components/Modal";
import { Columns } from "../features/vistas/Columns";
import type { Col } from "../api/admin";
import { useConfirm } from "../components/ConfirmDialog";
import { useToast } from "../components/Toast";
import { exportTable } from "../services/exportTable";
export default function AdminList({ kind: k }: { kind: Resource }) {
  const h = useList(k),
    user = useUser(),
    confirm = useConfirm(),
    { showToast } = useToast();
  const [cols, setCols] = useState<Col[] | null>(null),
    [busy, setBusy] = useState(false);
  const can = (a: string) => user?.codigosPermiso.includes(k + "." + a);
  const locked = (r: { id: number; codigo?: unknown }) =>
    ((k === "modulos" || k === "roles") && r.id === 1) ||
    (k === "funciones" &&
      /^(usuarios|modulos|funciones|roles|vistas|repartos)\.(leer|crear|editar|eliminar|anular)$/.test(
        String(r.codigo),
      ));
  const from = useLocation().search;
  const actions = (r: Row) => (
    <div className="wb-row">
      {!locked(r) && can("editar") && (
        <Link state={{ from }} to={String(r.id)}>
          <IcoPencil /> Editar
        </Link>
      )}
      {!locked(r) &&
        !(k === "usuarios" && (r.id === 1 || r.id === user?.id)) &&
        !(k === "vistas" && r.id <= 6) &&
        can("eliminar") && (
          <button
            disabled={h.remove.isPending}
            onClick={async () => {
              if (
                await confirm({
                  message: "¿Eliminar " + r.nombre + "?",
                })
              )
                h.remove.mutate(r.id);
            }}
          >
            <IcoTrash /> Eliminar
          </button>
        )}
    </div>
  );
  const visible = (h.columns.data ?? []).filter((c) => c.mostrar);
  async function download(format: "PDF" | "Excel") {
    setBusy(true);
    try {
      await exportTable(
        (await h.all()).map((r) =>
          Object.fromEntries(
            visible.map((c) => [c.nombre, String(r[c.codigo] ?? "")]),
          ),
        ),
        resources[k],
        format,
      );
    } catch {
      showToast("error", "No se pudo exportar");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="wb-panel admin-list">
      <PageHeader
        className="wb-row"
        title={resources[k]}
        actions={
          can("crear") && (
            <Link className="wb-primary" to="nuevo" state={{ from }}>
              <IcoPlus /> Nuevo
            </Link>
          )
        }
      />
      <div className="wb-row">
        <SearchInput
          aria-label="Buscar por nombre"
          placeholder="Buscar por nombre"
          value={h.search}
          onChange={h.filter}
        />
        <Button
          variant="columns"
          tooltip={false}
          icon={<IcoColumns />}
          onClick={() => setCols(h.columns.data ?? [])}
        >
          Columnas
        </Button>
        {(["Excel", "PDF"] as const).map((f) => (
          <button
            key={f}
            disabled={busy || !h.items.length}
            onClick={() => download(f)}
          >
            {f === "Excel" ? (
              <FileSpreadsheet size={16} />
            ) : (
              <FileText size={16} />
            )}{" "}
            {f}
          </button>
        ))}
      </div>
      {h.rows.error || h.columns.error ? (
        <p role="alert">No se pudo cargar el listado.</p>
      ) : h.rows.isPending || h.columns.isPending ? (
        <p>Cargando…</p>
      ) : !h.items.length ? (
        <p>Sin resultados.</p>
      ) : (
        <DataTable
          columns={visible.map((c) => ({
            key: c.codigo,
            label: c.nombre,
            sortKey: c.codigo === "nombre" ? "nombre" : undefined,
          }))}
          data={h.items}
          rowKey="id"
          pagination={h.pagination}
          onSort={h.sort}
          getSortDir={(key) => (key === "nombre" ? h.dir : null)}
          renderActions={actions}
          renderCard={(r) => (
            <>
              <strong>{r.nombre}</strong>
              {visible
                .filter((c) => c.codigo !== "nombre")
                .map((c) => (
                  <p key={c.codigo}>
                    {c.nombre} · {String(r[c.codigo] ?? "—")}
                  </p>
                ))}
              {actions(r)}
            </>
          )}
        />
      )}
      {cols && (
        <Modal title="Configurar columnas" open onClose={() => setCols(null)}>
          <div className="wb-panel">
            <Columns items={cols} update={setCols} />
            <button
              className="wb-primary"
              disabled={!cols.some((c) => c.mostrar) || h.preferences.isPending}
              onClick={() =>
                h.preferences.mutate(cols, { onSuccess: () => setCols(null) })
              }
            >
              <IcoSave /> Guardar
            </button>
          </div>
        </Modal>
      )}
    </section>
  );
}
