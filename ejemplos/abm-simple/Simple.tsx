import { useState } from "react";
import { DataTable } from "../../client/src/components/ui/DataTable";
import { useConfirm } from "../../client/src/components/ConfirmDialog";
import { name } from "../../client/src/schemas/admin";
export default function Simple() {
  const [data, set] = useState(["General", "Interno"]),
    [idx, edit] = useState(-1),
    [value, change] = useState("");
  const [write, grant] = useState(true),
    confirm = useConfirm();
  function reset() {
    edit(-1);
    change("");
  }
  return (
    <section className="wb-panel">
      <h1>Etiquetas</h1>
      <label>
        <input
          type="checkbox"
          checked={write}
          onChange={() => {
            grant(!write);
            reset();
          }}
        />
        Simular permiso de escritura
      </label>
      {write && (
        <form
          className="wb-row"
          onSubmit={(e) => {
            e.preventDefault();
            if (name.safeParse(value).success && !data.includes(value.trim())) {
              set(
                idx < 0
                  ? [...data, value.trim()]
                  : data.map((s, i) => (i === idx ? value.trim() : s)),
              );
              reset();
            }
          }}
        >
          <input
            required
            value={value}
            onChange={(e) => change(e.target.value)}
          />
          <button type="button" onClick={reset}>
            Cancelar
          </button>
          <button
            className="wb-primary"
            disabled={!value.trim() || data.includes(value.trim())}
          >
            Guardar
          </button>
        </form>
      )}
      <DataTable
        data={data.map((nombre, id) => ({ id, nombre }))}
        columns={[{ key: "nombre", label: "Nombre" }]}
        rowKey="id"
        renderActions={(r) =>
          write && (
            <div className="wb-row">
              <button
                onClick={() => {
                  edit(r.id);
                  change(r.nombre);
                }}
              >
                Editar
              </button>
              <button
                onClick={async () => {
                  if (await confirm({ message: "¿Eliminar etiqueta?" })) {
                    set(data.filter((s) => s !== r.nombre));
                    reset();
                  }
                }}
              >
                Eliminar
              </button>
            </div>
          )
        }
      />
    </section>
  );
}
