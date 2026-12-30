import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { repartos } from "../../api/repartos";
import type { Resumen } from "../../api/repartos";
import { useToast } from "../../components/Toast";
import { useDebounce } from "./useDebounce";
import { useServerPagination } from "./useServerPagination";
import type { PageSize } from "./usePagination";

export function useAcciones() {
  const client = useQueryClient(),
    { showToast } = useToast();
  const [preview, setPreview] = useState<Resumen | null>(null);
  const onError = (e: Error) => showToast("error", e.message);
  const onSuccess = () => client.invalidateQueries({ queryKey: ["repartos"] });
  return {
    preview,
    setPreview,
    anular: useMutation({ mutationFn: repartos.anular, onSuccess, onError }),
    preferencias: useMutation({
      mutationFn: repartos.preferencias,
      onSuccess,
      onError,
    }),
  };
}
export function useRepartos() {
  const [search, setSearch] = useSearchParams();
  const [texto, setTexto] = useState(search.get("q") ?? "");
  const q = useDebounce(texto, 300);
  function cambio(key: string, value: string) {
    const next = new URLSearchParams(search);
    value ? next.set(key, value) : next.delete(key);
    if (key !== "page") next.delete("page");
    setSearch(next, { replace: true });
  }
  useEffect(() => {
    if (q !== (search.get("q") ?? "")) cambio("q", q);
  }, [q]);
  const page = Math.max(Number(search.get("page")) || 1, 1);
  const pageSize = (
    [10, 20, 50, 100].includes(Number(search.get("limit")))
      ? Number(search.get("limit"))
      : 20
  ) as PageSize;
  const params = new URLSearchParams(search);
  params.set("offset", String((page - 1) * pageSize));
  params.set("limit", String(pageSize));
  const rows = useQuery({
    queryKey: ["repartos", params.toString()],
    queryFn: ({ signal }) => repartos.lista(params.toString(), signal),
  });
  const columns = useQuery({
    queryKey: ["repartos", "cols"],
    queryFn: repartos.columnas,
  });
  const setPage = (n: number | ((p: number) => number)) =>
    cambio("page", String(typeof n === "number" ? n : n(page)));
  const items = rows.data?.rows ?? [];
  const pag = useServerPagination({
    page,
    setPage,
    pageSize,
    setPageSize: (n) => cambio("limit", String(n)),
    total: rows.data?.total ?? 0,
    items,
  });
  useEffect(() => {
    if (rows.data && page > pag.totalPages)
      setPage(Math.max(1, pag.totalPages));
  }, [rows.data, page, pag.totalPages]);
  return {
    search,
    aplicar: (v: URLSearchParams) => setSearch(v, { replace: true }),
    texto,
    setTexto,
    cambio,
    limpiar() {
      setTexto("");
      setSearch({}, { replace: true });
    },
    rows,
    columns,
    items,
    pag,
  };
}
export function useFicha(id: number) {
  const client = useQueryClient();
  const detalle = useQuery({
    queryKey: ["repartos", "detalle", id],
    queryFn: ({ signal }) => repartos.detalle(id, signal),
    enabled: !!id,
    refetchOnWindowFocus: false,
  });
  const mapa = useQuery({
    queryKey: ["plano-ve"],
    queryFn: repartos.mapa,
    staleTime: Infinity,
  });
  const actualizar = () =>
    client.invalidateQueries({ queryKey: ["repartos"], refetchType: "none" });
  const guardar = useMutation({
    mutationFn: repartos.guardar,
    onSuccess: actualizar,
  });
  const calcular = useMutation({
    mutationFn: repartos.calcular,
    onSuccess: actualizar,
  });
  const ubicar = useMutation({ mutationFn: repartos.ubicar });
  return { detalle, mapa, guardar, calcular, ubicar };
}
export function usePdf(row: Resumen) {
  return useQuery({
    queryKey: ["vista-pdf", row.id, row.version],
    queryFn: ({ signal }) => repartos.pdf(row, signal),
    gcTime: 0,
    refetchOnWindowFocus: false,
    retry: false,
  });
}
export function useTotalFiltrado(datos: URLSearchParams) {
  const query = useDebounce(datos.toString(), 280);
  const count = useQuery({
    queryKey: ["repartos", "total", query],
    queryFn: ({ signal }) => repartos.lista(query, signal),
    retry: false,
  });
  return {
    total: count.data?.total,
    pendiente: count.isFetching || query !== datos.toString(),
    error: count.isError,
  };
}
