import { useSearchParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { admin, type Draft } from "../../api/admin";
import type { Resource } from "../../components/LayoutMenu";
import { useToast } from "../../components/Toast";
import { useSession } from "../../contexts/UserContext";
import { useDebounce } from "./useDebounce";
import { useServerPagination } from "./useServerPagination";
import type { PageSize } from "./usePagination";
export function useList(k: Resource) {
  const [params, setParams] = useSearchParams();
  const [search, filter] = useState(params.get("q") ?? ""),
    q = useDebounce(search, 250);
  const [dir, order] = useState<"asc" | "desc">(
    params.get("dir") === "desc" ? "desc" : "asc",
  );
  const [page, setPage] = useState(
      Math.max(1, parseInt(params.get("page") ?? "1") || 1),
    ),
    [pageSize, setPageSize] = useState<PageSize>(
      ([10, 20, 50, 100].includes(Number(params.get("size")))
        ? Number(params.get("size"))
        : 20) as PageSize,
    );
  useEffect(() => {
    const next = new URLSearchParams();
    if (q) next.set("q", q);
    if (dir === "desc") next.set("dir", dir);
    if (page > 1) next.set("page", String(page));
    if (pageSize !== 20) next.set("size", String(pageSize));
    if (next.toString() !== params.toString())
      setParams(next, { replace: true });
  }, [q, dir, page, pageSize]);
  const api = admin(k),
    cache = useQueryClient(),
    { showToast } = useToast();
  const rows = useQuery({
    queryKey: [k, q, dir, page, pageSize],
    queryFn: () => api.list(q, dir, (page - 1) * pageSize, pageSize),
  });
  const columns = useQuery({ queryKey: [k, "columns"], queryFn: api.columns });
  const items = rows.data?.rows ?? [],
    total = rows.data?.total ?? 0;
  const pagination = useServerPagination({
    page,
    setPage,
    pageSize,
    setPageSize,
    items,
    total,
  });
  useEffect(() => {
    if (rows.data && page > pagination.totalPages)
      setPage(pagination.totalPages);
  }, [rows.data, page, pagination.totalPages]);
  const changes = {
    onSuccess: () => cache.invalidateQueries({ queryKey: [k] }),
    onError: (e: Error) => showToast("error", e.message),
  };
  const preferences = useMutation({ mutationFn: api.preferences, ...changes });
  const remove = useMutation({ mutationFn: api.remove, ...changes });
  return {
    search,
    filter: (s: string) => {
      setPage(1);
      filter(s);
    },
    dir,
    sort: () => {
      setPage(1);
      order(dir === "asc" ? "desc" : "asc");
    },
    rows,
    columns,
    items,
    pagination,
    preferences,
    remove,
    async all() {
      const data = [];
      for (let offset = 0; offset < total; offset += 100)
        data.push(...(await api.list(q, dir, offset, 100)).rows);
      return data;
    },
  };
}
export function useEditor(k: Resource, id: number) {
  const api = admin(k),
    cache = useQueryClient(),
    { refreshSession } = useSession();
  const record = useQuery({
    queryKey: [k, "item", id],
    queryFn: () => api.record(id),
    enabled: !!id,
  });
  const options = useQuery({ queryKey: [k, "options"], queryFn: api.options });
  const save = useMutation({
    mutationFn: (d: Draft) => api.save(id, d),
    onSuccess: async () => {
      await cache.invalidateQueries();
      if (k === "usuarios" || k === "roles") await refreshSession();
    },
  });
  return { record, options, save };
}
