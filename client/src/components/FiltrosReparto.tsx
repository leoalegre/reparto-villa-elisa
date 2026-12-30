import { useState } from "react";
import { RotateCcw, Check, ArrowDownUp } from "lucide-react";
import { Fecha } from "./ui/Fecha";
import { SearchableOptionSelect } from "./ui/SearchableOptionSelect";
import { useTotalFiltrado } from "../lib/hooks/useRepartos";
import { Modal } from "./Modal";
const estados = ["BORRADOR", "LISTO", "ANULADO"];
export function CamposFiltro({
  params,
  cambio,
}: {
  params: URLSearchParams;
  cambio: (k: string, v: string) => void;
}) {
  return (
    <>
      {["desde", "hasta"].map((k) => (
        <Fecha
          key={k}
          label={k === "desde" ? "Desde" : "Hasta"}
          value={params.get(k) ?? ""}
          onChange={(v) => cambio(k, v)}
        />
      ))}
      <label>
        Estado
        <SearchableOptionSelect
          emptyLabel="Todos"
          value={estados.indexOf(params.get("estado") ?? "") + 1}
          options={["Borrador", "Listo", "Anulado"].map((label, i) => ({
            id: i + 1,
            label,
          }))}
          onChange={(v) => cambio("estado", estados[v - 1] ?? "")}
        />
      </label>
    </>
  );
}
export function FiltrosMoviles({
  params,
  apply,
  close,
}: {
  params: URLSearchParams;
  apply: (p: URLSearchParams) => void;
  close: () => void;
}) {
  const [draft, set] = useState(() => {
    const d = new URLSearchParams(params);
    d.delete("page");
    return d;
  });
  function cambio(k: string, v: string) {
    const d = new URLSearchParams(draft);
    if (v) d.set(k, v);
    else d.delete(k);
    set(d);
  }
  const { total, pendiente, error } = useTotalFiltrado(draft);
  const invalid =
    !!draft.get("hasta") && (draft.get("desde") ?? "") > draft.get("hasta")!;
  return (
    <Modal
      open
      compact
      mobileCentered
      title="Filtros del reparto"
      onClose={close}
    >
      <div className="wb-panel ve-fields">
        <CamposFiltro params={draft} cambio={cambio} />
        <button
          className="ve-control"
          onClick={() =>
            cambio("dir", draft.get("dir") === "asc" ? "desc" : "asc")
          }
        >
          <ArrowDownUp size={16} />{" "}
          {draft.get("dir") === "asc"
            ? "Más antiguos primero"
            : "Más recientes primero"}
        </button>
        {invalid && <p role="alert">Revisá el rango de fechas.</p>}
        <div className="wb-row">
          <button
            onClick={() =>
              set(
                new URLSearchParams(
                  draft.has("q") ? { q: draft.get("q")! } : {},
                ),
              )
            }
          >
            <RotateCcw size={16} /> Limpiar
          </button>
          <button
            className="wb-primary"
            disabled={invalid || pendiente}
            onClick={() => apply(draft)}
          >
            <Check size={16} />
            {pendiente
              ? "Buscando…"
              : error
                ? "Aplicar"
                : "Ver " + total + " resultados"}
          </button>
        </div>
      </div>
    </Modal>
  );
}
