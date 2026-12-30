import { SearchableOptionSelect } from "../components/ui/SearchableOptionSelect";
import { IcoSave, IcoX } from "../components/Icons";
import { useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useUser } from "../contexts/UserContext";
import { useEditor } from "../lib/hooks/useAdmin";
import { useConfirmNavigationBlocker } from "../lib/hooks/useConfirmNavigationBlocker";
import { useToast } from "../components/Toast";
import { resources, type Resource } from "../components/LayoutMenu";
import { Columns } from "../features/vistas/Columns";
import type { Draft } from "../api/admin";
import { name, password } from "../schemas/admin";
export default function Form({ kind: k }: { kind: Resource }) {
  const from = useLocation().state?.from ?? "";
  const param = useParams().id,
    id = param === "nuevo" ? 0 : Number(param),
    nav = useNavigate();
  const user = useUser(),
    { showToast } = useToast();
  const [draft, set] = useState<Draft | null>(null);
  const { allowNextNavigation } = useConfirmNavigationBlocker({
    enabled: !!draft,
  });
  const { record, options, save } = useEditor(k, id);
  if (!user?.codigosPermiso.includes(k + (id ? ".editar" : ".crear")))
    return <p>Acceso restringido</p>;
  if (
    !Number.isInteger(id) ||
    (id === 0 && param !== "nuevo") ||
    id < 0 ||
    record.error ||
    options.error
  )
    return <p>No se encontró el registro.</p>;
  if ((id && record.isPending) || options.isPending) return <p>Cargando…</p>;
  const d: Draft = draft ??
    record.data ?? { nombre: "", idEstado: 1, columnas: [], permisos: [] };
  const update = (v: Partial<Draft>) => set({ ...d, ...v });
  const back = () => nav("/sistema/" + k + from);
  function select(
    key: "idRol" | "idEstado" | "idModulo",
    label: string,
    items: string,
  ) {
    return (
      <label>
        {label}
        <SearchableOptionSelect
          value={d[key] ?? 0}
          onChange={(v) => update({ [key]: v })}
          options={(options.data?.[items] ?? []).map((o) => ({
            id: o.id,
            label: o.nombre,
          }))}
          emptyLabel="Seleccionar"
          allowEmpty={false}
        />
      </label>
    );
  }
  const permissions = d.permisos ?? [];
  return (
    <form
      className="wb-panel"
      onSubmit={(e) => {
        e.preventDefault();
        if (
          !name.safeParse(d.nombre).success ||
          (d.clave && !password.safeParse(d.clave).success)
        ) {
          showToast(
            "error",
            "Revisá el nombre y la clave (8 caracteres, letras y números).",
          );
          return;
        }
        if (
          (k === "usuarios" && (!d.idRol || !d.idEstado)) ||
          (k === "funciones" && !d.idModulo)
        ) {
          showToast("error", "Completá las opciones requeridas.");
          return;
        }
        save.mutate(
          { ...d, email: d.email ?? "", clave: d.clave || undefined },
          {
            onSuccess: () => {
              showToast("success", "Cambios guardados");
              allowNextNavigation();
              back();
            },
          },
        );
      }}
    >
      <h1>
        {resources[k]} · {id ? record.data?.nombre : "Nuevo"}
      </h1>
      <div className="wb-grid">
        <label>
          Nombre
          <input
            required
            maxLength={100}
            value={d.nombre}
            onChange={(e) => update({ nombre: e.target.value })}
          />
        </label>
        {k === "usuarios" && (
          <>
            <label>
              Usuario
              <input
                required
                autoComplete="off"
                value={d.usuario ?? ""}
                onChange={(e) => update({ usuario: e.target.value })}
              />
            </label>
            <label>
              Correo
              <input
                type="email"
                value={d.email ?? ""}
                onChange={(e) => update({ email: e.target.value })}
              />
            </label>
            <label>
              Contraseña {id ? "(dejar vacía para conservar)" : ""}
              <input
                type="password"
                minLength={8}
                required={!id}
                autoComplete="new-password"
                value={d.clave ?? ""}
                onChange={(e) => update({ clave: e.target.value })}
              />
            </label>
            {select("idRol", "Rol", "roles")}
            {select("idEstado", "Estado", "estados")}
          </>
        )}
        {k === "funciones" && (
          <>
            {select("idModulo", "Módulo", "modulos")}
            <label>
              Código
              <input
                disabled={!!id}
                required
                pattern="[a-z][a-z0-9_.\-]{0,49}"
                value={d.codigo ?? ""}
                onChange={(e) => update({ codigo: e.target.value })}
              />
            </label>
          </>
        )}
      </div>
      {k === "roles" && (
        <fieldset>
          <legend>Permisos</legend>
          <div className="wb-grid">
            {options.data.funciones.map((f) => (
              <label key={f.id}>
                <input
                  type="checkbox"
                  checked={
                    f.codigo === "repartos.leer" || permissions.includes(f.id)
                  }
                  disabled={f.codigo === "repartos.leer"}
                  onChange={(e) =>
                    update({
                      permisos: e.target.checked
                        ? [...permissions, f.id]
                        : permissions.filter((n) => n !== f.id),
                    })
                  }
                />
                {f.nombre}
              </label>
            ))}
          </div>
        </fieldset>
      )}
      {k === "vistas" && (
        <Columns
          edit
          custom={!id || id > 6}
          items={d.columnas ?? []}
          update={(columnas) => update({ columnas })}
        />
      )}
      {save.error && <p role="alert">{save.error.message}</p>}
      <div className="wb-row modal-form-actions modal-form-actions--cancel-left">
        <button type="button" onClick={back}>
          <IcoX /> Cancelar
        </button>
        <button disabled={save.isPending} className="wb-primary">
          <IcoSave /> Guardar
        </button>
      </div>
    </form>
  );
}
