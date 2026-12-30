import { blank, cents, type Doc, type Draft } from "./schema.ts";
export function repository() {
  const docs: Doc[] = Array.from({ length: 26 }, (_, i) => ({
    ...blank(),
    id: i + 1,
    responsable: i % 2 ? "Ana" : "Luis",
    referencia: "Ejemplo " + (i + 1),
    lineas: [{ nombre: "Ficha", cantidad: i + 1, valor: 1.25 }],
  }));
  function list(p: URLSearchParams) {
    const q = p.get("q")?.toLowerCase() || "",
      from = p.get("desde") || "",
      to = p.get("hasta") || "9999";
    const filtered = docs
      .filter(
        (d) =>
          d.fecha >= from &&
          d.fecha <= to &&
          (d.referencia + " " + d.responsable).toLowerCase().includes(q) &&
          (!p.get("persona") || d.responsable === p.get("persona")),
      )
      .sort((a, b) => (a.id - b.id) * (p.get("dir") === "asc" ? 1 : -1));
    const offset = Number(p.get("offset") || 0),
      limit = Math.min(100, Number(p.get("limit") || 10));
    return {
      total: filtered.length,
      sum: filtered.reduce((n, d) => n + cents(d), 0),
      rows: filtered.slice(offset, offset + limit),
    };
  }
  return {
    list,
    get: (id: number) => docs.find((d) => d.id === id),
    save: (d: Draft, id: number) => {
      const row = { ...d, id: id || docs.length + 1 };
      if (id && !docs[id - 1]) throw Error("Documento inexistente");
      docs[row.id - 1] = row;
      return row;
    },
  };
}
