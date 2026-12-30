import { useState, useEffect, useRef } from "react";
import type { PDFDocumentProxy } from "pdfjs-dist";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  ZoomIn,
  ZoomOut,
  Maximize,
  RotateCcw,
} from "lucide-react";
import type { Resumen } from "../api/repartos";
import { ApiError } from "../api/core";
import { usePdf } from "../lib/hooks/useRepartos";
import { descargar } from "../services/repartos";
import { Modal } from "./Modal";
import s from "./VisorReparto.module.css";

export function VisorReparto({
  row,
  close,
}: {
  row: Resumen;
  close: () => void;
}) {
  const query = usePdf(row),
    file = query.data;
  const outdated =
    query.error instanceof ApiError && query.error.status === 409;
  return (
    <Modal
      open
      fullPage
      bodyNoScroll
      title={"Reparto " + row.id}
      onClose={close}
      headerRight={
        file && (
          <button className={s.download} onClick={() => descargar(file, row)}>
            <Download size={17} /> Descargar
          </button>
        )
      }
    >
      {file ? (
        <Lector file={file} />
      ) : (
        <div className={s.notice}>
          {query.isError ? (
            <>
              <span role="alert">
                {outdated
                  ? "El reparto cambió. Volvé a abrirlo."
                  : query.error.message}
              </span>
              {!outdated && (
                <button onClick={() => query.refetch()}>
                  <RotateCcw size={16} /> Reintentar
                </button>
              )}
            </>
          ) : (
            <span role="status">Preparando el PDF…</span>
          )}
        </div>
      )}
    </Modal>
  );
}

function Lector({ file }: { file: Blob }) {
  const [doc, setDoc] = useState<PDFDocumentProxy>(),
    [failed, fail] = useState(false);
  const [page, setPage] = useState(1),
    [zoom, setZoom] = useState(1),
    [width, setWidth] = useState(0);
  const viewport = useRef<HTMLDivElement>(null),
    canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let closed = false,
      dispose: (() => void) | undefined;
    async function load() {
      const [pdf, worker, data] = await Promise.all([
        import("pdfjs-dist/legacy/build/pdf.mjs"),
        import("pdfjs-dist/legacy/build/pdf.worker.min.mjs?url"),
        file.arrayBuffer(),
      ]);
      if (closed) return;
      pdf.GlobalWorkerOptions.workerSrc = worker.default;
      const task = pdf.getDocument({ data, isOffscreenCanvasSupported: false });
      dispose = () => {
        void task.destroy();
      };
      const result = await task.promise;
      if (!closed) setDoc(result);
    }
    load().catch(() => {
      if (!closed) fail(true);
    });
    return () => {
      closed = true;
      dispose?.();
    };
  }, [file]);
  useEffect(() => {
    const el = viewport.current;
    if (!el) return;
    const measure = () => setWidth(el.clientWidth);
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    measure();
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const node = canvas.current;
    if (!doc || !node || !width) return;
    let cancelled = false,
      cancel: (() => void) | undefined;
    async function renderPage(pdf: PDFDocumentProxy, c: HTMLCanvasElement) {
      const sheet = await pdf.getPage(page);
      if (cancelled) return;
      const natural = sheet.getViewport({ scale: 1 });
      const cssWidth = Math.max(1, width - 16) * zoom;
      const scale = cssWidth / natural.width;
      // Limitar la memoria del lienzo incluso al ampliar un plano de gran formato.
      const ratio = Math.min(
        Math.max(1.35, window.devicePixelRatio || 1),
        Math.sqrt(8500000 / (natural.width * natural.height)) / scale,
      );
      const view = sheet.getViewport({ scale: scale * ratio });
      c.width = Math.floor(view.width);
      c.height = Math.floor(view.height);
      c.style.width = cssWidth + "px";
      const task = sheet.render({ canvas: c, viewport: view });
      cancel = () => task.cancel();
      await task.promise;
    }
    renderPage(doc, node).catch(() => {
      if (!cancelled) fail(true);
    });
    return () => {
      cancelled = true;
      cancel?.();
    };
  }, [doc, page, zoom, width]);
  const pinch = useRef(0);
  const magnify = (v: number) => {
    const el = viewport.current;
    const next = Math.max(1, Math.min(5, v));
    if (!el || zoom === next) return;
    const x = (el.scrollLeft + el.clientWidth / 2) / zoom,
      y = (el.scrollTop + el.clientHeight / 2) / zoom;
    setZoom(next);
    requestAnimationFrame(() => {
      el.scrollTo(
        Math.max(0, x * next - el.clientWidth / 2),
        Math.max(0, y * next - el.clientHeight / 2),
      );
    });
  };
  const turn = (n: number) => {
    setPage(n);
    setZoom(1);
    viewport.current?.scrollTo(0, 0);
  };
  if (failed)
    return (
      <p className={s.notice} role="alert">
        No se pudo mostrar la vista previa. Podés descargar el PDF y abrirlo en
        el teléfono.
      </p>
    );
  return (
    <>
      <div className={s.tools}>
        <button
          aria-label="Página anterior"
          disabled={page <= 1}
          onClick={() => turn(page - 1)}
        >
          <ChevronLeft />
        </button>
        <span aria-live="polite">
          {page} / {doc?.numPages ?? "…"}
        </span>
        <button
          aria-label="Página siguiente"
          disabled={!doc || page >= doc.numPages}
          onClick={() => turn(page + 1)}
        >
          <ChevronRight />
        </button>
        <button
          aria-label="Alejar"
          disabled={zoom <= 1}
          onClick={() => magnify(zoom - 0.5)}
        >
          <ZoomOut />
        </button>
        <button aria-label="Ajustar al ancho" onClick={() => magnify(1)}>
          <Maximize />
        </button>
        <button
          aria-label="Acercar"
          disabled={zoom >= 5}
          onClick={() => magnify(zoom + 0.5)}
        >
          <ZoomIn />
        </button>
      </div>
      <div
        ref={viewport}
        className={s.view}
        tabIndex={0}
        onTouchStart={(e) => {
          if (e.touches.length === 2)
            pinch.current = separacion(e.touches) / zoom;
        }}
        onTouchMove={(e) => {
          if (e.touches.length === 2 && pinch.current)
            magnify(separacion(e.touches) / pinch.current);
        }}
        onTouchEnd={() => {
          pinch.current = 0;
        }}
      >
        {!doc && <p role="status">Abriendo el documento…</p>}
        <canvas ref={canvas} aria-label={"Página " + page + " del PDF"} />
      </div>
    </>
  );
}
function separacion(t: React.TouchList) {
  return Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
}
