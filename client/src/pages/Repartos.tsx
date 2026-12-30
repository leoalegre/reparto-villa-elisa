import { VisorReparto } from "../components/VisorReparto";
import { CamposFiltro, FiltrosMoviles } from "../components/FiltrosReparto";
import { SearchInput } from "../components/ui/SearchInput";
import {
  FileText,
  SlidersHorizontal,
  Ellipsis,
  Package,
  MapPin,
  Search,
} from "lucide-react";
import { useState, useLayoutEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  IcoAnular,
  IcoColumns,
  IcoPlus,
  IcoSave,
  IcoClearFilters,
  IcoEye,
} from "../components/Icons";
import { useRepartos, useAcciones } from "../lib/hooks/useRepartos";
import { useUser } from "../contexts/UserContext";
import { DataTable, useCompact } from "../components/ui/DataTable";
import { HistorialSummariesBar } from "../components/ui/HistorialSummariesBar";
import { Modal } from "../components/Modal";
import { Columns } from "../features/vistas/Columns";
import { useConfirm } from "../components/ConfirmDialog";
import { km, minutos } from "../services/repartos";
import type { Resumen } from "../api/repartos";
import type { Col } from "../api/admin";
import s from "./Repartos.module.css";

let posicionPendiente = 0;
export default function Repartos() {
  const h = useRepartos(),
    a = useAcciones(),
    user = useUser(),
    confirm = useConfirm();
  const [cols, setCols] = useState<Col[] | null>(null);
  const can = (action: string) =>
    user?.codigosPermiso.includes("repartos." + action);
  const { search: from } = useLocation();
  const compact = useCompact(),
    [filters, showFilters] = useState(false),
    [more, setMore] = useState<Resumen | null>(null);
  const [restore, setRestore] = useState(() => posicionPendiente);
  useLayoutEffect(() => {
    if (restore && h.rows.data && h.columns.data) {
      window.scrollTo(0, restore);
      posicionPendiente = 0;
      setRestore(0);
    }
  }, [restore, h.rows.data, h.columns.data]);
  const abrir = (r: Resumen) => (
    <Link
      className={s.open}
      title={r.referencia}
      to={String(r.id)}
      state={{ from }}
    >
      {r.referencia || "Reparto " + r.id}
    </Link>
  );
  const ver = (r: Resumen) =>
    r.estado === "LISTO" && (
      <button title="Ver PDF" onClick={() => a.setPreview(r)}>
        <FileText size={17} />
        Ver PDF
      </button>
    );
  const anular = (r: Resumen) => (
    <>
      {can("anular") && r.estado !== "ANULADO" && (
        <button
          className={s.danger}
          disabled={a.anular.isPending}
          onClick={async () => {
            if (
              await confirm({
                title: "Anular reparto",
                message:
                  "¿Anular el reparto " +
                  r.id +
                  "? Se conservarán los pedidos y ya no se podrá editar.",
                confirmLabel: "Anular",
              })
            )
              a.anular.mutate(r, { onSuccess: () => setMore(null) });
          }}
        >
          <IcoAnular />
          Anular
        </button>
      )}
    </>
  );
  const card = (r: Resumen) => (
    <>
      <div className={s.cardTitle}>
        {abrir(r)}
        {format(r, "estado")}
      </div>
      <div className={s.cardData}>
        <span>{format(r, "fecha")}</span>
        {h.columns.data
          ?.filter(
            (c) =>
              c.mostrar &&
              !["fecha", "estado", "referencia"].includes(c.codigo) &&
              r[c.codigo as keyof Resumen] !== null,
          )
          .map((c) => (
            <span key={c.codigo}>
              {c.codigo === "cantidadPedidos" ? (
                <Package size={14} />
              ) : c.codigo === "cantidadParadas" ? (
                <MapPin size={14} />
              ) : null}
              {format(r, c.codigo)}{" "}
              {c.codigo.startsWith("cantidad")
                ? c.nombre
                    .toLowerCase()
                    .replace(
                      /s$/,
                      r[c.codigo as keyof Resumen] === 1 ? "" : "s",
                    )
                : ""}
            </span>
          ))}
      </div>
      <div className={s.cardActions}>
        {ver(r)}
        {can("anular") && r.estado !== "ANULADO" && (
          <button aria-label="Más acciones" onClick={() => setMore(r)}>
            <Ellipsis size={20} />
          </button>
        )}
      </div>
    </>
  );
  const format = (r: Resumen, k: string) => {
    switch (k) {
      case "fecha":
        return r.fecha.split("-").reverse().join("/");
      case "referencia":
        return abrir(r);
      case "estado":
        return (
          <span className={s.badge} data-state={r.estado}>
            {r.estado.toLowerCase()}
          </span>
        );
      case "metros":
        return km(r.metros);
      case "segundos":
        return minutos(r.segundos);
      default:
        return r[k as keyof Resumen];
    }
  };
  const sums = h.rows.data?.sumas;
  const active = !!(
    h.texto ||
    h.search.get("desde") ||
    h.search.get("hasta") ||
    h.search.get("estado")
  );
  const nuevo = can("crear") && (
    <Link to="nuevo" state={{ from }} className="wb-primary">
      <IcoPlus /> Nuevo reparto
    </Link>
  );
  return (
    <section
      className={"wb-panel " + s.page}
      onClickCapture={(event) => {
        if ((event.target as HTMLElement).closest("a")) {
          posicionPendiente = window.scrollY;
        }
      }}
    >
      <header className={s.heading}>
        <div>
          <small>CORREO · VILLA ELISA</small>
          <h1>Repartos</h1>
        </div>
        {nuevo}
      </header>
      <div className={s.filters}>
        <div className={s.search}>
          <Search size={17} />
          <SearchInput
            value={h.texto}
            aria-label="Buscar por referencia"
            maxLength={120}
            placeholder="Buscar reparto"
            onChange={h.setTexto}
          />
        </div>
        {compact ? (
          <button
            aria-label="Filtros"
            data-active={
              !!(
                h.search.get("desde") ||
                h.search.get("hasta") ||
                h.search.get("estado")
              )
            }
            onClick={() => showFilters(true)}
          >
            <SlidersHorizontal size={18} />
          </button>
        ) : (
          <>
            <CamposFiltro params={h.search} cambio={h.cambio} />
            <button onClick={h.limpiar} title="Limpiar filtros">
              <IcoClearFilters /> Limpiar
            </button>
          </>
        )}
        <button
          aria-label="Columnas"
          disabled={!h.columns.data}
          onClick={() => setCols(h.columns.data ?? [])}
        >
          <IcoColumns />
          {!compact && "Columnas"}
        </button>
      </div>
      {filters && (
        <FiltrosMoviles
          params={h.search}
          close={() => showFilters(false)}
          apply={(d) => {
            h.aplicar(d);
            showFilters(false);
          }}
        />
      )}
      {more && (
        <Modal
          compact
          mobileCentered
          open
          title={more.referencia || "Reparto " + more.id}
          onClose={() => setMore(null)}
        >
          <div className="wb-row">{anular(more)}</div>
        </Modal>
      )}
      {a.preview && (
        <VisorReparto row={a.preview} close={() => a.setPreview(null)} />
      )}
      {h.rows.error || h.columns.error ? (
        <p role="alert">
          No se pudo cargar el historial. Revisá los filtros y la conexión.
        </p>
      ) : h.rows.isPending || h.columns.isPending ? (
        <p>Cargando repartos…</p>
      ) : !h.items.length ? (
        <div className={s.empty}>
          <svg
            width="74"
            height="58"
            viewBox="0 0 74 58"
            aria-hidden
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
          >
            <path
              d="M10 43H51a8 8 0 0 0 0-16H27a8 8 0 0 1 0-16H51"
              strokeDasharray="4 4"
            />
            <circle cx="10" cy="43" r="6" fill="white" />
            <path d="M55 29Q37 5 55 4Q73 5 55 29Z" fill="#ffcf59" />
            <circle cx="55" cy="13" r="3" />
          </svg>
          <h2>
            {active ? "No hay coincidencias" : "Prepará el primer reparto"}
          </h2>
          {active ? (
            <p>Probá con otras fechas o limpiá los filtros.</p>
          ) : (
            <p>
              Pegá los pedidos de Excel, revisá el mapa y descargá la hoja de
              ruta.
            </p>
          )}
        </div>
      ) : (
        <DataTable<Resumen>
          renderCard={card}
          summaryPlacement="top"
          columns={h.columns.data
            .filter((c) => c.mostrar)
            .map((c) => ({
              key: c.codigo,
              label: c.nombre,
              sortKey: c.codigo === "fecha" ? "fecha" : undefined,
              render: (r) => format(r, c.codigo),
            }))}
          data={h.items}
          rowKey="id"
          pagination={h.pag}
          onSort={() =>
            h.cambio("dir", h.search.get("dir") === "asc" ? "desc" : "asc")
          }
          getSortDir={() => (h.search.get("dir") === "asc" ? "asc" : "desc")}
          summaryBar={
            <HistorialSummariesBar
              meta={
                compact
                  ? h.rows.data?.total +
                    (h.rows.data?.total === 1 ? " reparto" : " repartos")
                  : undefined
              }
              items={[
                { label: "Pedidos", value: String(sums?.cantidadPedidos ?? 0) },
                { label: "Paradas", value: String(sums?.cantidadParadas ?? 0) },
              ]}
            />
          }
          renderActions={(r) => (
            <div className={s.actions}>
              <Link to={String(r.id)} state={{ from }}>
                <IcoEye />
                Abrir
              </Link>
              {ver(r)}
              {anular(r)}
            </div>
          )}
        />
      )}
      {cols && (
        <Modal title="Configurar columnas" open onClose={() => setCols(null)}>
          <Columns items={cols} update={setCols} />
          <button
            className="wb-primary"
            disabled={a.preferencias.isPending || !cols.some((c) => c.mostrar)}
            onClick={() =>
              a.preferencias.mutate(cols, { onSuccess: () => setCols(null) })
            }
          >
            <IcoSave />
            Guardar
          </button>
        </Modal>
      )}
    </section>
  );
}
