import {
  useId,
  useEffect,
  useLayoutEffect,
  useRef,
  useCallback,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { Tooltip } from "./ui/Tooltip";
import { lockModalScroll, unlockModalScroll } from "../utils/modalScrollLock";
import {
  isTopmostModalLayer,
  registerModalLayer,
  unregisterModalLayer,
  type ModalLayer,
} from "../utils/modalStack";
import styles from "./Modal.module.css";

interface ModalProps {
  title: string;
  open: boolean;
  onClose: (reason?: "header-close" | "escape") => void;
  children: React.ReactNode;
  /** Contenido a la derecha del título en la barra del modal (ej. tabs Yeso/Pintura/Cerámica) */
  headerRight?: React.ReactNode;
  /** Ancho medio (tablas pequeñas) */
  wide?: boolean;
  /** Casi ancho de página (tablas grandes, selección de registros) */
  wider?: boolean;
  /** Entre `wide` y `wider` (~80% del ancho máximo de `wider`, p. ej. formularios con tabla chica) */
  wideMid?: boolean;
  /** Casi toda la pantalla (ej. formulario producción con tabla grande) */
  fullPage?: boolean;
  /** Si true, el body no hace scroll; solo el contenido interno (ej. tabla) puede scrollear. */
  bodyNoScroll?: boolean;
  /** Cabecera: por defecto `tableHeader` (mismos tokens que thead de tablas). `sidebarDark` = panel lateral (buscadores, cobros, etc.). `default` = cabecera clara legacy. */
  headerVariant?: "default" | "sidebarDark" | "tableHeader";
  /** Cerrar (×): `danger` = fondo rojo y texto blanco (ABM genérico y formularios simples). */
  closeVariant?: "default" | "danger";
  /** Marco más compacto: menos padding del overlay y panel sin borde (listados a pantalla casi llena). */
  denseFrame?: boolean;
  /** Panel angosto (~28rem) para utilidades compactas (convertidor, etc.). */
  compact?: boolean;
  /** Ancho según contenido (formularios compactos de dos paneles, etc.). */
  fitContent?: boolean;
  /** Con `fitContent`: tope ~56rem (selección de registros). */
  fitContentWide?: boolean;
  /** Con `wide` + `bodyNoScroll`: alto acotado para listados (selección de registros). */
  wideCompactList?: boolean;
  /** Si true, no mueve el foco al primer control del body al abrir (p. ej. selección de registros). */
  skipInitialFocus?: boolean;
  /** En móvil (≤768px): centra el panel en pantalla. `compact`/`true` ≈26rem; `nearFull` casi pantalla con margen fino. */
  mobileCentered?: boolean | "compact" | "nearFull";
}

const FOCUSABLE =
  'button, [href], input:not([tabindex="-1"]), select, textarea, [tabindex]:not([tabindex="-1"])';

function isConfirmDialogOpen(): boolean {
  return (
    document.querySelector('[role="alertdialog"][aria-modal="true"]') != null
  );
}

function getFocusables(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (el) =>
      !el.hasAttribute("disabled") &&
      el.getAttribute("aria-hidden") !== "true" &&
      !(el as HTMLInputElement).readOnly,
  );
}

export function Modal({
  title,
  open,
  onClose,
  children,
  headerRight,
  wide = false,
  wider = false,
  wideMid = false,
  fullPage = false,
  bodyNoScroll = false,
  headerVariant = "tableHeader",
  closeVariant = "default",
  denseFrame = false,
  compact = false,
  fitContent = false,
  fitContentWide = false,
  wideCompactList = false,
  skipInitialFocus = false,
  mobileCentered = false,
}: ModalProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<ModalLayer | null>(null);
  const [stackZIndex, setStackZIndex] = useState(10400);
  const previousActiveRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const stableOnClose = useCallback(
    (reason?: "header-close" | "escape") => onCloseRef.current(reason),
    [],
  );

  useLayoutEffect(() => {
    if (!open) {
      if (layerRef.current) {
        unregisterModalLayer(layerRef.current.layerId);
        layerRef.current = null;
      }
      return;
    }
    const layer = registerModalLayer();
    layerRef.current = layer;
    setStackZIndex(layer.zIndex);
    return () => {
      if (layerRef.current) {
        unregisterModalLayer(layerRef.current.layerId);
        layerRef.current = null;
      }
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    previousActiveRef.current = document.activeElement as HTMLElement | null;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (isConfirmDialogOpen()) return;
      const layer = layerRef.current;
      if (!layer || !isTopmostModalLayer(layer.layerId)) return;
      stableOnClose("escape");
    };
    document.addEventListener("keydown", handleEsc);
    lockModalScroll();
    return () => {
      document.removeEventListener("keydown", handleEsc);
      unlockModalScroll();
      if (previousActiveRef.current?.focus) previousActiveRef.current.focus();
    };
  }, [open, stableOnClose]);

  const didInitialFocusRef = useRef(false);
  useEffect(() => {
    if (!open) {
      didInitialFocusRef.current = false;
      return;
    }
    if (didInitialFocusRef.current) return;
    const id = requestAnimationFrame(() => {
      const panel = panelRef.current;
      if (!panel) return;
      didInitialFocusRef.current = true;
      if (skipInitialFocus) return;
      if (window.matchMedia?.("(pointer:coarse)").matches) {
        panel.focus({ preventScroll: true });
        return;
      }
      const focusables = getFocusables(panel);
      const header = panel.querySelector(`.${styles.header}`);
      const firstInBody = focusables.find((el) => !header?.contains(el));
      if (firstInBody) firstInBody.focus();
    });
    return () => cancelAnimationFrame(id);
  }, [open, skipInitialFocus]);

  useEffect(() => {
    if (!open || !panelRef.current) return;
    const panel = panelRef.current;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.key !== "Tab" ||
        !layerRef.current ||
        !isTopmostModalLayer(layerRef.current.layerId)
      )
        return;
      const focusables = getFocusables(panel);
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey) {
        if (
          document.activeElement === first ||
          document.activeElement === panel
        ) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    panel.addEventListener("keydown", handleKeyDown);
    return () => panel.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  useEffect(() => {
    if (!open || !panelRef.current) return;
    const panel = panelRef.current;
    const ourOverlay = panel.parentElement;
    const header = panel.querySelector(`.${styles.header}`);
    const handleFocusIn = (e: FocusEvent) => {
      const target = e.target as Node;
      if (
        !layerRef.current ||
        !isTopmostModalLayer(layerRef.current.layerId) ||
        panel.contains(target)
      )
        return;
      if ((target as HTMLElement).closest?.('[data-allow-modal-focus="true"]'))
        return;
      const targetModal = (target as HTMLElement).closest?.(
        '[aria-modal="true"]',
      );
      if (targetModal && targetModal !== ourOverlay) return;
      const focusables = getFocusables(panel);
      const firstInBody = focusables.find((el) => !header?.contains(el));
      if (firstInBody) {
        requestAnimationFrame(() => firstInBody.focus());
      }
    };
    document.addEventListener("focusin", handleFocusIn, true);
    return () => document.removeEventListener("focusin", handleFocusIn, true);
  }, [open]);

  if (!open) return null;

  const isMobileCentered =
    mobileCentered === true ||
    mobileCentered === "compact" ||
    mobileCentered === "nearFull";
  const isMobileCenteredNearFull = mobileCentered === "nearFull";

  const panelClass = fullPage
    ? styles.panelFull
    : wider
      ? styles.panelWider
      : wideMid
        ? styles.panelWideMid
        : wide
          ? styles.panelWide
          : fitContent
            ? styles.panelFitContent
            : compact
              ? styles.panelCompact
              : "";
  const modalContent = (
    <div
      className={`${styles.overlay} ${denseFrame ? styles.overlayDense : ""} ${isMobileCentered ? styles.overlayMobileCentered : ""} ${isMobileCenteredNearFull ? styles.overlayMobileCenteredNearFull : ""}`}
      style={{ zIndex: stackZIndex }}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      data-fullscreen={fullPage || undefined}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        className={`${styles.panel} ${panelClass} ${bodyNoScroll ? styles.panelBodyNoScroll : ""} ${fitContentWide ? styles.panelFitContentWide : ""} ${(wide || wideMid) && wideCompactList ? styles.panelWideCompactList : ""} ${denseFrame ? styles.panelDense : ""} ${headerVariant === "sidebarDark" ? styles.panelWithDarkHeader : ""} ${headerVariant === "tableHeader" ? styles.panelWithTableHeader : ""}`}
      >
        <div
          className={`${styles.header} ${headerVariant === "sidebarDark" ? styles.headerSidebarDark : ""} ${headerVariant === "tableHeader" ? styles.headerTableHeader : ""}`}
        >
          <h2 id={titleId} className={styles.title}>
            {title}
          </h2>
          <div className={styles.headerRight}>
            {headerRight}
            <Tooltip content="Cerrar">
              <button
                type="button"
                onClick={() => stableOnClose("header-close")}
                className={`${styles.close} ${closeVariant === "danger" ? styles.closeDanger : ""}`}
                aria-label="Cerrar"
              >
                &times;
              </button>
            </Tooltip>
          </div>
        </div>
        <div
          className={`${styles.body} ${bodyNoScroll ? styles.bodyNoScroll : ""}`}
        >
          {children}
        </div>
      </div>
    </div>
  );

  /* Portal a body para que el overlay quede por encima de todo (incl. barra de rutas / breadcrumb) */
  return createPortal(modalContent, document.body);
}
