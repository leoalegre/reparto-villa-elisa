import {
  useCallback,
  useEffect,
  useRef,
  type ComponentPropsWithoutRef,
  type PointerEvent as ReactPointerEvent,
} from "react";
import type { NavLayoutPreference } from "./useNavLayoutPreference";

export type NavChromeDragHostProps = Pick<ComponentPropsWithoutRef<"div">, "onPointerDownCapture">;

/** Movimiento mínimo desde el inicio antes de considerar salida del chrome. */
const MIN_MOVE_PX = 10;
const CHROME_PAD_PX = 12;

/** Borde más cercano: laterales → costado, arriba → barra superior, abajo → dock. */
export function pickNavLayoutByViewportPosition(
  clientX: number,
  clientY: number,
  vw: number,
  vh: number,
): NavLayoutPreference | null {
  const margin = Math.max(56, Math.min(vw, vh) * 0.11);
  const candidates: Array<{ d: number; layout: NavLayoutPreference }> = [
    { d: clientX, layout: "side" },
    { d: vw - clientX, layout: "side" },
    { d: clientY, layout: "top" },
    { d: vh - clientY, layout: "dock" },
  ];
  candidates.sort((a, b) => a.d - b.d);
  if (candidates[0].d > margin * 1.65) return null;
  return candidates[0].layout;
}

function blockNextDocumentClick() {
  const block = (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    document.removeEventListener("click", block, true);
  };
  document.addEventListener("click", block, true);
}

type Session = {
  pointerId: number;
  startX: number;
  startY: number;
  dragging: boolean;
  chromeEl: HTMLElement;
};

export interface UseNavLayoutChromeDragOptions {
  enabled: boolean;
  onChangeLayout: (mode: NavLayoutPreference) => void;
  /** Al superar el umbral de arrastre (p. ej. cerrar submenús anclados). */
  onDragThreshold?: () => void;
}

/**
 * Arrastrar desde el chrome del menú hacia un borde de la ventana para cambiar layout.
 * Sin `setPointerCapture` en el contenedor: los NavLink y botones reciben el clic con normalidad.
 */
export function useNavLayoutChromeDrag({ enabled, onChangeLayout, onDragThreshold }: UseNavLayoutChromeDragOptions) {
  const sessionRef = useRef<Session | null>(null);
  const removeWinListenersRef = useRef<(() => void) | null>(null);

  const clearWinListeners = useCallback(() => {
    removeWinListenersRef.current?.();
    removeWinListenersRef.current = null;
  }, []);

  useEffect(() => () => clearWinListeners(), [clearWinListeners]);

  const onPointerDownCapture = useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      if (!enabled || e.button !== 0) return;
      if (sessionRef.current != null) return;

      const chromeEl = e.currentTarget;
      const pointerId = e.pointerId;
      const startX = e.clientX;
      const startY = e.clientY;

      sessionRef.current = {
        pointerId,
        startX,
        startY,
        dragging: false,
        chromeEl,
      };

      const onWinMove = (ev: PointerEvent) => {
        const s = sessionRef.current;
        if (!s || ev.pointerId !== s.pointerId) return;
        const dx = ev.clientX - s.startX;
        const dy = ev.clientY - s.startY;
        if (Math.hypot(dx, dy) < MIN_MOVE_PX) return;
        const rect = s.chromeEl.getBoundingClientRect();
        const inside =
          ev.clientX >= rect.left - CHROME_PAD_PX &&
          ev.clientX <= rect.right + CHROME_PAD_PX &&
          ev.clientY >= rect.top - CHROME_PAD_PX &&
          ev.clientY <= rect.bottom + CHROME_PAD_PX;
        if (!s.dragging && !inside) {
          s.dragging = true;
          document.body.classList.add("navLayoutChromeDragging");
          onDragThreshold?.();
        }
      };

      const onWinUp = (ev: PointerEvent) => {
        const s = sessionRef.current;
        if (!s || ev.pointerId !== s.pointerId) return;
        clearWinListeners();
        sessionRef.current = null;
        document.body.classList.remove("navLayoutChromeDragging");
        if (s.dragging) {
          const next = pickNavLayoutByViewportPosition(ev.clientX, ev.clientY, window.innerWidth, window.innerHeight);
          if (next != null) onChangeLayout(next);
          blockNextDocumentClick();
        }
      };

      window.addEventListener("pointermove", onWinMove);
      window.addEventListener("pointerup", onWinUp);
      window.addEventListener("pointercancel", onWinUp);
      removeWinListenersRef.current = () => {
        window.removeEventListener("pointermove", onWinMove);
        window.removeEventListener("pointerup", onWinUp);
        window.removeEventListener("pointercancel", onWinUp);
      };
    },
    [enabled, onChangeLayout, onDragThreshold, clearWinListeners],
  );

  const navChromeDragProps: NavChromeDragHostProps = enabled ? { onPointerDownCapture } : {};

  return { navChromeDragProps };
}
