import { schema } from "./schema.ts";
import { repository } from "./service.ts";
const db = repository();
export function router(method: string, path: string, body: unknown) {
  const u = new URL(path, "http://localhost");
  if (!/^\/(\d+)?$/.test(u.pathname)) throw Error();
  const id = Number(u.pathname.slice(1));
  if (method === "GET") return id ? db.get(id) : db.list(u.searchParams);
  if (method === (id ? "PUT" : "POST")) return db.save(schema.parse(body), id);
  throw Error();
}
