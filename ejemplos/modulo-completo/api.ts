import type { Doc, Draft } from "./schema";
async function send<T>(
  suffix: string,
  method = "GET",
  body?: Draft,
): Promise<T> {
  const r = await fetch("/demo/documentos/" + suffix, {
    method,
    body: JSON.stringify(body),
    headers: { "Content-Type": "application/json" },
  });
  if (!r.ok) throw Error("No se pudo procesar el documento");
  return r.json();
}
export const api = {
  list: (params: URLSearchParams) =>
    send<{ rows: Doc[]; sum: number; total: number }>("?" + params),
  get: (id: number) => send<Doc>(String(id)),
  save: (id: number, d: Draft) =>
    send<Doc>(id ? String(id) : "", id ? "PUT" : "POST", d),
};
