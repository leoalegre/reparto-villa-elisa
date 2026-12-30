import { VisorReparto } from "../components/VisorReparto";
import { Fecha } from "../components/ui/Fecha";
import {
  FileText,
  List,
  Map as MapIcon,
  Navigation,
  MapPin,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { useUser } from "../contexts/UserContext";
import { useConfirmNavigationBlocker } from "../lib/hooks/useConfirmNavigationBlocker";
import { useFicha, useAcciones } from "../lib/hooks/useRepartos";
import {
  importar,
  entradas,
  fechaLocal,
  km,
  minutos,
  mapaUrl,
} from "../services/repartos";
import type { Detalle, Entrada, Parada, Punto } from "../api/repartos";
import { MapaReparto } from "../components/MapaReparto";
import {
  IcoArrowLeft,
  IcoApply,
  IcoPencil,
  IcoSave,
  IcoPlus,
  IcoRecalculate,
  IcoTrash,
} from "../components/Icons";
import { useConfirm } from "../components/ConfirmDialog";
import { useToast } from "../components/Toast";
import { Modal } from "../components/Modal";
import s from "./Repartos.module.css";

const labels = {
  PENDIENTE: "Sin ubicar",
  APROXIMADA: "Por confirmar",
  EXTERIOR: "Fuera del área",
  CONFIRMADA: "Ubicada",
};
export default function RepartoForm() {
  const param = useParams().id,
    id = param === "nuevo" ? 0 : Number(param);
  const user = useUser(),
    can = (action: string) =>
      user?.codigosPermiso.includes("repartos." + action);
  const h = useFicha(id),
    { preview, setPreview } = useAcciones(),
    nav = useNavigate(),
    from = useLocation().state?.from ?? "";
  const confirm = useConfirm(),
    { showToast } = useToast();
  const [saved, setSaved] = useState<Detalle>(),
    [date, setDate] = useState(fechaLocal),
    [title, setTitle] = useState("");
  const [ps, setPs] = useState<Parada[]>([]),
    [raw, setRaw] = useState(""),
    [dirty, setDirty] = useState(false);
  const [index, setIndex] = useState(-1),
    [editing, setEditing] = useState(false),
    [err, error] = useState("");
  const [mobileMap, showMap] = useState(false),
    [add, setAdd] = useState(!id);
  const [edit, setEdit] = useState<{
    i: number;
    j: number;
    item: Entrada;
  } | null>(null);
  const focus = useRef<HTMLTextAreaElement>(null);
  const listY = useRef(0),
    tabs = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!window.matchMedia("(max-width:850px)").matches) return;
    if (mobileMap) {
      listY.current = window.scrollY;
      tabs.current?.scrollIntoView({ block: "start" });
    } else if (listY.current) window.scrollTo(0, listY.current);
  }, [mobileMap]);
  const active = ps[index],
    ready = saved?.estado === "LISTO" && !dirty && !raw.trim(),
    closed = saved?.estado === "ANULADO";
  const writable = !!can(id ? "editar" : "crear") && !closed;
  const busy =
    h.ubicar.isPending || h.guardar.isPending || h.calcular.isPending;
  const pending = ps.filter((p) => p.ubicacion !== "CONFIRMADA").length;
  const all = entradas(ps);
  const codes = new Set<string>();
  const duplicates = all.filter((p) => {
    if (!p.numero) return false;
    if (codes.has(p.numero)) return true;
    codes.add(p.numero);
    return false;
  });
  const { allowNextNavigation } = useConfirmNavigationBlocker({
    enabled: dirty || !!raw.trim() || !!edit,
  });
  const back = "/repartos" + from;
  function load(r: Detalle) {
    setSaved(r);
    setDate(r.fecha);
    setTitle(r.referencia);
    setPs(r.paradas);
    setDirty(false);
    setIndex(-1);
    setEditing(false);
    setAdd(false);
  }
  useEffect(() => {
    if (h.detalle.data && !h.detalle.isFetching && !saved) load(h.detalle.data);
  }, [h.detalle.data, h.detalle.isFetching, saved]);
  if (
    (param !== "nuevo" && (!Number.isInteger(id) || id < 1)) ||
    h.detalle.isError
  )
    return (
      <p role="alert">
        No se encontró el reparto. <Link to={back}>Volver</Link>
      </p>
    );
  if (!id && !writable) return <p>Sin permiso para crear repartos.</p>;
  if (id && !saved) return <p>Cargando reparto…</p>;
  function select(i: number, start = false) {
    setIndex(i);
    setEditing(start);
    showMap(i >= 0);
    error("");
  }
  function modify(next: Parada[]) {
    setDirty(true);
    setPs(next.map((p) => ({ ...p, orden: undefined })));
    error("");
  }
  function move(punto: Punto) {
    if (!writable || !editing || busy || !active) return;
    modify(
      ps.map((p, i) =>
        i !== index ? p : { ...p, punto, ubicacion: "APROXIMADA" },
      ),
    );
  }
  async function accept() {
    if (!active.punto || busy || !writable) return;
    if (
      active.revision > 0 &&
      String(active.actual) !== String(active.punto) &&
      !(await confirm({
        variant: "primary",
        confirmLabel: "Actualizar",
        message:
          "¿Actualizar esta puerta para los próximos repartos al guardar?",
      }))
    )
      return;
    try {
      await h.ubicar.mutateAsync([
        {
          ...active.pedidos[0],
          acceso: active.acceso,
          punto: active.punto,
          confirmada: true,
          revision: active.revision,
        },
      ]);
      const next = ps.map((p, i): Parada =>
        i === index ? { ...p, ubicacion: "CONFIRMADA" } : p,
      );
      modify(next);
      const j = next.findIndex((p) => p.ubicacion !== "CONFIRMADA");
      select(j, j >= 0);
      if (j < 0) showMap(false);
    } catch (e) {
      error((e as Error).message);
    }
  }
  async function locate(items: Entrada[]) {
    try {
      const groups = await h.ubicar.mutateAsync(items);
      modify(groups);
      setEdit(null);
      const j = groups.findIndex((g) => g.ubicacion !== "CONFIRMADA");
      select(j, j !== -1);
      setAdd(false);
      return true;
    } catch (e) {
      error((e as Error).message);
      return false;
    }
  }
  async function append() {
    try {
      if (await locate([...all, ...importar(raw)])) setRaw("");
    } catch (e) {
      error((e as Error).message);
      focus.current?.focus();
    }
  }
  async function change() {
    if (!edit) return;
    const { i, j, item } = edit;
    const pos = ps.slice(0, i).reduce((n, p) => n + p.pedidos.length, 0) + j;
    const old = all[pos];
    all[pos] = {
      ...old,
      ...item,
      ...(item.direccion !== old.direccion || item.acceso !== old.acceso
        ? { confirmada: false, punto: null, revision: 0 }
        : {}),
    };
    await locate(all);
  }
  async function remove(i: number, j: number) {
    if (
      !(await confirm({
        message: "¿Quitar este pedido del reparto?",
        confirmLabel: "Quitar",
      }))
    )
      return;
    const next = ps
      .map((p, k) =>
        i === k ? { ...p, pedidos: p.pedidos.filter((_, l) => l !== j) } : p,
      )
      .filter((p) => p.pedidos.length);
    modify(next);
    select(-1);
    showMap(false);
    if (!next.length) setAdd(true);
  }
  async function persist(route: boolean) {
    if (busy || raw.trim() || !date || !ps.length) return;
    const action = route ? "Calcular recorrido" : "Guardar cambios";
    if (
      !(await confirm({
        variant: "primary",
        title: action,
        message:
          (dirty
            ? "Guardar " + all.length + " pedidos en " + ps.length + " paradas"
            : "Usar las " + ps.length + " paradas guardadas") +
          (route ? " y calcular el recorrido desde el correo." : "."),
        confirmLabel: action,
      }))
    )
      return;
    error("");
    let current = saved;
    try {
      if (dirty || !current) {
        current = await h.guardar.mutateAsync({
          id: id || undefined,
          version: saved?.version ?? 0,
          referencia: title,
          fecha: date,
          pedidos: all,
        });
        load(current);
      }
      if (route && current.estado !== "LISTO") {
        current = await h.calcular.mutateAsync(current);
        load(current);
        showMap(false);
      }
      showToast(
        "success",
        route ? "Recorrido listo para ver." : "Reparto guardado.",
      );
      if (!id || !route) {
        allowNextNavigation();
        nav(route ? "/repartos/" + current.id : back, {
          replace: true,
          state: { from },
        });
      }
    } catch (e) {
      const message = (e as Error).message;
      error(message);
      if (!id && current) {
        showToast("error", message);
        allowNextNavigation();
        nav("/repartos/" + current.id, { replace: true, state: { from } });
      }
    }
  }
  const list = ps
    .map((p, i) => ({ p, i }))
    .sort(
      (a, b) =>
        Number(a.p.ubicacion === "CONFIRMADA") -
        Number(b.p.ubicacion === "CONFIRMADA"),
    );
  const canSave = !busy && !!date && !!ps.length && !raw.trim();
  return (
    <section className={"wb-panel " + s.page}>
      <header className={s.heading}>
        <div>
          <small>
            VILLA ELISA · {closed ? "ANULADO" : ready ? "LISTO" : "BORRADOR"}
          </small>
          <h1>{id ? "Reparto " + id : "Nuevo reparto"}</h1>
        </div>
        {ready && (
          <button className="wb-primary" onClick={() => setPreview(saved!)}>
            <FileText size={17} /> Ver PDF
          </button>
        )}
      </header>
      {preview && <VisorReparto row={preview} close={() => setPreview(null)} />}
      <div className={s.filters}>
        <Fecha
          label="Fecha"
          value={date}
          disabled={busy || !writable}
          onChange={(v) => {
            if (v !== date) {
              setDate(v);
              setDirty(true);
            }
          }}
        />
        <label className={s.grow}>
          Referencia
          <input
            placeholder="Ej. Mañana"
            maxLength={120}
            disabled={busy || !writable}
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              setDirty(true);
            }}
          />
        </label>
        <div className={s.depart}>
          <span>S</span>
          <div>
            <small>Salida en auto</small>
            <strong>Correo · José Manuel Estrada 1306</strong>
          </div>
        </div>
      </div>
      {err && (
        <p role="alert" className={s.warn}>
          {err}
        </p>
      )}
      {raw.trim() && (
        <p className={s.hint}>
          Tocá «Agregar y ubicar» para incorporar los pedidos antes de guardar.
        </p>
      )}
      {!date && <p className={s.warn}>Completá la fecha del reparto.</p>}
      {duplicates.length > 0 && (
        <p className={s.warn}>
          Revisá los números de pedido repetidos ·{" "}
          {[...new Set(duplicates.map((d) => d.numero))].join(", ")}
        </p>
      )}
      <div className={s.stats} aria-live="polite">
        <b>
          {all.length} {all.length === 1 ? "pedido" : "pedidos"}
        </b>
        <span>
          {ps.length} {ps.length === 1 ? "parada" : "paradas"}
        </span>
        {ready ? (
          <>
            <b>{km(saved!.metros)}</b>
            <b>{minutos(saved!.segundos)} de manejo</b>
            <span>Orden {saved!.metodo?.toLowerCase()}</span>
          </>
        ) : pending > 0 ? (
          <span className={s.attention}>
            {pending} por revisar · PDF bloqueado
          </span>
        ) : (
          !!ps.length && <span>Todas ubicadas</span>
        )}
      </div>
      <div ref={tabs} className={s.switch}>
        <button aria-pressed={!mobileMap} onClick={() => showMap(false)}>
          <List size={17} /> Lista
        </button>
        <button aria-pressed={mobileMap} onClick={() => showMap(true)}>
          <MapIcon size={17} /> Mapa
        </button>
      </div>
      <div className={s.split} data-map={mobileMap}>
        <div className={s.panel}>
          {writable &&
            (add ? (
              <div className={s.input}>
                <label htmlFor="direcciones">
                  <strong>Agregar pedidos</strong>
                </label>
                <p id="ayuda-direcciones">
                  Pegá las columnas de Excel (pedido, cliente y dirección) o
                  escribí una dirección por línea.
                </p>
                <textarea
                  ref={focus}
                  id="direcciones"
                  aria-describedby="ayuda-direcciones"
                  rows={5}
                  disabled={busy}
                  value={raw}
                  onChange={(e) => setRaw(e.target.value)}
                  placeholder={"Mitre 1200\nSan Martín 1400"}
                />
                {!ps.length && (
                  <small className={s.groupHint}>
                    Los pedidos de una misma dirección se agrupan en una parada.
                  </small>
                )}
                <div className={s.actions}>
                  <button
                    className="wb-primary"
                    disabled={!raw.trim() || busy}
                    onClick={append}
                  >
                    <IcoPlus />
                    Agregar y ubicar
                  </button>
                  {!!ps.length && !raw && (
                    <button onClick={() => setAdd(false)}>× Cerrar</button>
                  )}
                </div>
              </div>
            ) : (
              <button
                className={s.full}
                disabled={busy}
                onClick={() => {
                  setAdd(true);
                  requestAnimationFrame(() => focus.current?.focus());
                }}
              >
                <IcoPlus /> Agregar pedidos
              </button>
            ))}
          <div className={s.list}>
            {list.map(({ p, i }) => (
              <article key={i} className={s.stop} data-selected={index === i}>
                <button
                  className={s.row}
                  onClick={() =>
                    select(i, writable && p.ubicacion !== "CONFIRMADA")
                  }
                >
                  <b className={p.ubicacion === "CONFIRMADA" ? s.ok : s.review}>
                    {p.orden ?? i + 1}
                  </b>
                  <span>
                    <strong>{p.pedidos[0].direccion}</strong>
                    {p.acceso && <small>{p.acceso}</small>}
                    <small>
                      {labels[p.ubicacion]} ·{" "}
                      {p.pedidos.length === 1
                        ? "1 pedido"
                        : p.pedidos.length + " pedidos"}
                    </small>
                  </span>
                </button>
                {p.pedidos.map((e, j) => (
                  <div key={j} className={s.order}>
                    <span>
                      {[e.numero, e.cliente].filter(Boolean).join(" · ") ||
                        "Dirección manual"}
                      {j > 0 && <small>{e.direccion}</small>}
                    </span>
                    {writable && (
                      <>
                        <button
                          aria-label={
                            "Editar pedido " + (e.numero || e.direccion)
                          }
                          disabled={busy}
                          onClick={() => {
                            error("");
                            setEdit({ i, j, item: { ...e, acceso: p.acceso } });
                          }}
                        >
                          <IcoPencil />
                        </button>
                        <button
                          aria-label={
                            "Quitar pedido " + (e.numero || e.direccion)
                          }
                          disabled={busy}
                          onClick={() => remove(i, j)}
                        >
                          <IcoTrash />
                        </button>
                      </>
                    )}
                  </div>
                ))}
                <div className={s.actions}>
                  {writable && (
                    <button disabled={busy} onClick={() => select(i, true)}>
                      <MapPin size={16} />{" "}
                      {p.ubicacion === "CONFIRMADA"
                        ? "Ajustar punto"
                        : "Revisar punto"}
                    </button>
                  )}
                  {p.ubicacion === "CONFIRMADA" && p.punto && (
                    <a target="_blank" rel="noreferrer" href={mapaUrl(p.punto)}>
                      <Navigation size={16} /> Cómo llegar
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
        <div className={s.viewer}>
          {active && (
            <div className={s.inspect}>
              <div>
                <strong>
                  {index + 1}. {active.pedidos[0].direccion}
                </strong>
                <small>
                  {editing
                    ? "Tocá la puerta en el mapa o arrastrá el punto."
                    : labels[active.ubicacion]}
                </small>
                {editing && !active.clave && (
                  <small>
                    Sin una altura identificable, la confirmación vale solo para
                    este reparto.
                  </small>
                )}
              </div>
              <div className={s.actions}>
                {editing && (
                  <button
                    disabled={busy || !active.punto}
                    className="wb-primary"
                    onClick={accept}
                  >
                    <IcoApply />
                    Confirmar punto
                  </button>
                )}
                <button
                  onClick={() => {
                    select(-1);
                    showMap(false);
                  }}
                >
                  × Volver
                </button>
              </div>
            </div>
          )}
          {h.mapa.data ? (
            <MapaReparto
              data={h.mapa.data}
              paradas={ps}
              selected={index}
              editing={editing}
              choose={(i) =>
                select(i, writable && ps[i].ubicacion !== "CONFIRMADA")
              }
              move={move}
              line={dirty ? null : (saved?.recorrido ?? null)}
            />
          ) : h.mapa.isError ? (
            <p role="alert">
              No se pudo abrir el plano.{" "}
              <button onClick={() => h.mapa.refetch()}>↻ Reintentar</button>
            </p>
          ) : (
            <p>Cargando plano…</p>
          )}
        </div>
      </div>
      <footer className={s.footer}>
        <Link to={back}>
          <IcoArrowLeft />
          {dirty ? "Cancelar" : "Historial"}
        </Link>
        <div className={s.actions}>
          {busy && (
            <span role="status">
              {h.calcular.isPending
                ? "Calculando…"
                : h.ubicar.isPending
                  ? "Ubicando…"
                  : "Guardando…"}
            </span>
          )}
          {writable && dirty && (
            <button disabled={!canSave} onClick={() => persist(false)}>
              <IcoSave /> Guardar {pending || !saved ? "borrador" : "cambios"}
            </button>
          )}
          {writable && can("editar") && !ready && (
            <button
              className="wb-primary"
              disabled={!canSave || pending > 0}
              onClick={() => persist(true)}
            >
              <IcoRecalculate /> Calcular recorrido
            </button>
          )}
        </div>
      </footer>
      {edit && (
        <Modal open title="Editar pedido" onClose={() => setEdit(null)}>
          <div className="wb-panel">
            <div className={s.edit}>
              {(["numero", "cliente", "direccion", "acceso"] as const).map(
                (key, j) => (
                  <label key={key}>
                    {
                      [
                        "Número de pedido",
                        "Cliente",
                        "Dirección",
                        "Acceso distinto (opcional)",
                      ][j]
                    }
                    <input
                      maxLength={[80, 180, 300, 50][j]}
                      value={edit.item[key] ?? ""}
                      onChange={(e) =>
                        setEdit({
                          ...edit,
                          item: { ...edit.item, [key]: e.target.value },
                        })
                      }
                    />
                  </label>
                ),
              )}
            </div>
            {err && <p role="alert">{err}</p>}
            <div className="wb-row modal-form-actions modal-form-actions--cancel-left">
              <button onClick={() => setEdit(null)}>× Cancelar</button>
              <button
                className="wb-primary"
                disabled={!edit.item.direccion.trim() || busy}
                onClick={change}
              >
                <IcoApply />
                Aplicar
              </button>
            </div>
          </div>
        </Modal>
      )}
    </section>
  );
}
