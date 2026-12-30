import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "./api";
import type { Draft, Doc } from "./schema";
export function useDocuments(p: URLSearchParams) {
  const result = useQuery({
    queryKey: ["documents", p.toString()],
    queryFn: () => api.list(p),
  });
  async function all() {
    const out: Doc[] = [],
      params = new URLSearchParams(p);
    params.set("limit", "100");
    for (let i = 0; i < (result.data?.total ?? 0); i += 100) {
      params.set("offset", String(i));
      out.push(...(await api.list(params)).rows);
    }
    return out;
  }
  return { result, all };
}
export function useDocument(id: number) {
  const cache = useQueryClient();
  const record = useQuery({
    queryKey: ["documents", id],
    queryFn: () => api.get(id),
    enabled: !!id,
  });
  const save = useMutation({
    mutationFn: (draft: Draft) => api.save(id, draft),
    onSuccess: () => cache.invalidateQueries({ queryKey: ["documents"] }),
  });
  return { record, save };
}
