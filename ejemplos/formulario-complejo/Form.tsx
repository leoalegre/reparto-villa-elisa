import { useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useDocument } from "../modulo-completo/hooks";
import { blank, cents, schema, type Draft } from "../modulo-completo/schema";
import { useConfirmNavigationBlocker } from "../../client/src/lib/hooks/useConfirmNavigationBlocker";
import { useConfirm } from "../../client/src/components/ConfirmDialog";
export default function Form() {
  const id = Number(useParams().id) || 0,
    read = useSearchParams()[0].has("ver"),
    key = "demo.draft." + id;
  const { record, save } = useDocument(id);
  const [draft, set] = useState<Draft | null>(() =>
    read ? null : JSON.parse(sessionStorage.getItem(key) || "null"),
  );
  const [error, message] = useState(""),
    nav = useNavigate(),
    confirm = useConfirm();
  const { allowNextNavigation } = useConfirmNavigationBlocker({
    enabled: !!draft,
  });
  const d = draft ?? record.data ?? blank();
  function update(patch: Partial<Draft>) {
    const next = { ...d, ...patch };
    set(next);
    sessionStorage.setItem(key, JSON.stringify(next));
  }
  if (id && record.isPending) return <p>Cargando…</p>;
  if (record.error) return <p>Error de consulta</p>;
  return (
    <form
      className="wb-panel"
      onSubmit={async (e) => {
        e.preventDefault();
        if (read) return;
        const parsed = schema.safeParse(d);
        if (!parsed.success) {
          message("Completá la cabecera y agregá al menos un detalle válido.");
          return;
        }
        if (
          await confirm({
            title: "Guardar documento",
            message: "¿Confirmar los cambios?",
            confirmLabel: "Guardar",
            variant: "primary",
          })
        )
          save.mutate(parsed.data, {
            onSuccess: () => {
              sessionStorage.removeItem(key);
              allowNextNavigation();
              nav("/");
            },
          });
      }}
    >
      <h1>{id ? "Documento " + id : "Nuevo documento"}</h1>
      <fieldset disabled={read || save.isPending}>
        <div className="wb-grid">
          {(["fecha", "referencia", "responsable"] as const).map((k) => (
            <label key={k}>
              {k}
              <input
                required
                type={k === "fecha" ? "date" : "text"}
                value={d[k]}
                onChange={(e) => update({ [k]: e.target.value })}
              />
            </label>
          ))}
        </div>
        <datalist id="opciones">
          <option>Ficha</option>
          <option>Carpeta</option>
        </datalist>
        {d.lineas.map((l, i) => (
          <div key={i} className="wb-row">
            {(["nombre", "cantidad", "valor"] as const).map((k) => (
              <label key={k}>
                {k}
                <input
                  list={k === "nombre" ? "opciones" : undefined}
                  type={k === "nombre" ? "text" : "number"}
                  min={k === "cantidad" ? 0.01 : 0}
                  step="0.01"
                  required
                  value={l[k]}
                  onChange={(e) =>
                    update({
                      lineas: d.lineas.map((row, j) =>
                        j === i
                          ? {
                              ...row,
                              [k]:
                                k === "nombre"
                                  ? e.target.value
                                  : Number(e.target.value),
                            }
                          : row,
                      ),
                    })
                  }
                />
              </label>
            ))}
            <button
              type="button"
              onClick={async () => {
                if (await confirm({ message: "¿Quitar línea?" }))
                  update({ lineas: d.lineas.filter((_, j) => j !== i) });
              }}
            >
              Quitar
            </button>
          </div>
        ))}
        <div className="wb-row">
          <button
            type="button"
            onClick={() =>
              update({
                lineas: [...d.lineas, { nombre: "", cantidad: 1, valor: 0 }],
              })
            }
          >
            + Agregar elemento
          </button>
          <strong>Total {(cents(d) / 100).toFixed(2)}</strong>
        </div>
        <label>
          Observaciones{" "}
          <textarea
            value={d.notas}
            onChange={(e) => update({ notas: e.target.value })}
          />
        </label>
      </fieldset>
      <p role="alert">{save.error?.message || error}</p>
      <div className="wb-row">
        <button
          type="button"
          onClick={async () => {
            if (
              !draft ||
              (await confirm({
                message: "¿Descartar el borrador?",
                confirmLabel: "Descartar",
              }))
            ) {
              if (!read) sessionStorage.removeItem(key);
              allowNextNavigation();
              nav("/");
            }
          }}
        >
          {read ? "Volver" : "Cancelar"}
        </button>
        {!read && (
          <button className="wb-primary" disabled={save.isPending}>
            Guardar
          </button>
        )}
      </div>
    </form>
  );
}
