import type { Col } from "../../api/admin";
export function Columns({
  items,
  update,
  edit = false,
  custom = false,
}: {
  items: Col[];
  update: (c: Col[]) => void;
  edit?: boolean;
  custom?: boolean;
}) {
  return (
    <div>
      {items.map((c, i) => {
        const change = (v: Partial<Col>) =>
          update(items.map((x, j) => (i === j ? { ...x, ...v } : x)));
        function move(to: number) {
          const next = [...items];
          next.splice(i, 1);
          next.splice(to, 0, c);
          update(next);
        }
        return (
          <div key={c.id ?? i} className="wb-row">
            <label>
              <input
                type="checkbox"
                checked={c.mostrar}
                onChange={(e) => change({ mostrar: e.target.checked })}
              />
              {edit ? "Visible" : c.nombre}
            </label>
            {edit && (
              <>
                <input
                  required
                  aria-label="Título"
                  value={c.nombre}
                  onChange={(e) => change({ nombre: e.target.value })}
                />
                <input
                  required
                  aria-label="Código"
                  value={c.codigo}
                  disabled={!custom}
                  onChange={(e) => change({ codigo: e.target.value })}
                />
              </>
            )}
            <button type="button" disabled={!i} onClick={() => move(i - 1)}>
              ↑
            </button>
            <button
              type="button"
              disabled={i === items.length - 1}
              onClick={() => move(i + 1)}
            >
              ↓
            </button>
            {custom && (
              <button
                type="button"
                onClick={() => update(items.filter((_, j) => i !== j))}
              >
                Quitar
              </button>
            )}
          </div>
        );
      })}
      {custom && (
        <button
          type="button"
          onClick={() =>
            update([...items, { nombre: "", codigo: "", mostrar: true }])
          }
        >
          Agregar columna
        </button>
      )}
    </div>
  );
}
