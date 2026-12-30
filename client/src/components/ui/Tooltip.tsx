/**
 * Tooltip — utilidad global de tooltips del sistema.
 *
 * Implementado con portal (createPortal → document.body) para escapar
 * de cualquier overflow:hidden, stacking context o tabla del DOM.
 *
 * Posicionamiento en dos pasadas via useLayoutEffect:
 *   1) Renderiza invisible fuera de pantalla para medirse.
 *   2) Calcula la posición según la preferencia y el espacio disponible.
 *   3) Aplica posición y anima — todo antes del primer paint del browser.
 *
 * Uso:
 *   <Tooltip content="Exporta la tabla a Excel">
 *     <button ...>Excel</button>
 *   </Tooltip>
 *
 *   // O en <Button> directamente:
 *   <Button tooltip="Exporta la tabla a Excel">Excel</Button>
 */

import {
  useState,
  useRef,
  useCallback,
  useId,
  isValidElement,
  cloneElement,
  useLayoutEffect,
  useEffect,
} from "react";
import { createPortal } from "react-dom";
import type { ReactElement, CSSProperties } from "react";
import styles from "./Tooltip.module.css";

export type TooltipPlacement = "top" | "bottom" | "right";

export interface TooltipProps {
  /** Texto corto orientado a acción. Máx. 6-7 palabras. */
  content: string;
  /** Elemento trigger. Debe ser un único ReactElement. */
  children: ReactElement;
  /** Preferencia de posición. Se ajusta automáticamente si no hay espacio. */
  placement?: TooltipPlacement;
}

const GAP = 8;    // px entre el trigger y el tooltip
const MARGIN = 8; // margen mínimo al borde del viewport

type TipPos = {
  style: CSSProperties;
  placement: TooltipPlacement;
  /** px desde el borde izquierdo del tooltip hasta el centro del trigger (para la flecha) */
  arrowLeft: number;
};

function resolve(
  trigger: DOMRect,
  tip: DOMRect,
  pref: TooltipPlacement,
): TipPos {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  if (pref === "right" && trigger.right + GAP + tip.width + MARGIN <= vw) {
    const top = Math.max(MARGIN, Math.min(
      trigger.top + (trigger.height - tip.height) / 2,
      vh - tip.height - MARGIN,
    ));
    return {
      style: { top, left: trigger.right + GAP },
      placement: "right",
      arrowLeft: 0,
    };
  }

  // Elegir placement según espacio disponible, respetando preferencia
  const above = trigger.top;
  const below = vh - trigger.bottom;
  let placement: TooltipPlacement;
  if (pref === "top") {
    placement =
      above >= tip.height + GAP ? "top"
      : below >= tip.height + GAP ? "bottom"
      : "top";
  } else {
    placement =
      below >= tip.height + GAP ? "bottom"
      : above >= tip.height + GAP ? "top"
      : "bottom";
  }

  // Centrar horizontalmente sobre el trigger, luego ajustar al viewport
  const cx = trigger.left + trigger.width / 2;
  const rawLeft = cx - tip.width / 2;
  const left = Math.max(MARGIN, Math.min(rawLeft, vw - tip.width - MARGIN));

  // La flecha apunta exactamente al centro del trigger, clampeada al box
  const arrowLeft = Math.max(
    tip.width * 0.12,
    Math.min(cx - left, tip.width * 0.88),
  );

  const top =
    placement === "top"
      ? trigger.top - tip.height - GAP
      : trigger.bottom + GAP;

  return { style: { top, left }, placement, arrowLeft };
}

export function Tooltip({ content, children, placement: pref = "top" }: TooltipProps) {
  const tipId = useId();
  const wrapRef = useRef<HTMLSpanElement>(null);
  const tipRef = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(false);
  const [pos, setPos] = useState<TipPos | null>(null);

  const show = useCallback(() => {
    if (!content) return;
    setVisible(true);
    setPos(null); // fase 1: renderiza invisible para medirse
  }, [content]);

  const hide = useCallback(() => {
    setVisible(false);
    setPos(null);
  }, []);

  // Fase 2: medir y posicionar antes del paint del browser
  useLayoutEffect(() => {
    if (!visible || !wrapRef.current || !tipRef.current) return;
    const triggerRect = wrapRef.current.getBoundingClientRect();
    const tipRect = tipRef.current.getBoundingClientRect();
    setPos(resolve(triggerRect, tipRect, pref));
  }, [visible, pref]);

  // Cerrar al hacer scroll o resize (posición ya no sería válida)
  useEffect(() => {
    if (!visible) return;
    const close = () => hide();
    window.addEventListener("scroll", close, { capture: true, passive: true });
    window.addEventListener("resize", close, { passive: true });
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") hide();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
      window.removeEventListener("keydown", onKey);
    };
  }, [visible, hide]);

  if (!content || !isValidElement(children)) return <>{children}</>;

  // Inyectar aria-describedby en el trigger para accesibilidad
  const child = cloneElement(children as ReactElement<Record<string, unknown>>, {
    "aria-describedby": tipId,
  });

  const tipClasses = [
    styles.tip,
    pos ? styles[pos.placement] : "",
    pos ? styles.visible : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <span
      ref={wrapRef}
      className={styles.wrap}
      onMouseEnter={show}
      onMouseLeave={hide}
      onClick={hide}
      onFocus={show}
      onBlur={hide}
    >
      {child}
      {visible &&
        createPortal(
          <span
            ref={tipRef}
            id={tipId}
            role="tooltip"
            className={tipClasses}
            style={pos?.style ?? { top: -9999, left: -9999, position: "fixed" }}
          >
            {content}
            {pos && (
              <span className={styles.arrow} style={{ left: pos.arrowLeft }} />
            )}
          </span>,
          document.body,
        )}
    </span>
  );
}
