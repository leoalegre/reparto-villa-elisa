/**
 * ConfirmDialog — diálogo de confirmación reutilizable.
 *
 * Uso directo con hook:
 *   const confirm = useConfirm();
 *   const ok = await confirm({ title: "¿Eliminar?", message: "Esta acción no se puede deshacer." });
 *   if (ok) { ... }
 *
 * El provider (<ConfirmProvider>) debe envolver la app (ya incluido en main.tsx a través de ToastProvider).
 */

import {
  createContext,
  useContext,
  useRef,
  useState,
  useCallback,
  useEffect,
} from "react";
import { createPortal } from "react-dom";
import styles from "./ConfirmDialog.module.css";
import {
  CONFIRM_ELIMINAR_TITULO,
  CONFIRM_ELIMINAR_MENSAJE,
  CONFIRM_ELIMINAR_LABEL,
  CONFIRM_CANCELAR_TITULO,
  CONFIRM_CANCELAR_MENSAJE,
  CONFIRM_CANCELAR_LABEL,
} from "../utils/constantes";
import { lockModalScroll, unlockModalScroll } from "../utils/modalScrollLock";

// ── Tipos ────────────────────────────────────────────────────────────────────

export interface ConfirmOptions {
  title?: string;
  message?: string;
  /** Texto del botón de confirmación. Default: "Eliminar" */
  confirmLabel?: string;
  /** Texto del botón de cancelar. Default: "Cancelar" */
  cancelLabel?: string;
  /** Variante de color del botón de confirmación. Default: "danger" */
  variant?: "danger" | "warning" | "primary";
  /** Si se define, se muestra checkbox "No volver a preguntar" y al confirmar se guarda en localStorage */
  dontAskAgainKey?: string;
}

type Resolver = (value: boolean) => void;

interface ConfirmContextValue {
  confirm: (opts: ConfirmOptions) => Promise<boolean>;
}

// ── Context ──────────────────────────────────────────────────────────────────

const ConfirmContext = createContext<ConfirmContextValue | null>(null);

export function useConfirm() {
  const ctx = useContext(ConfirmContext);
  if (!ctx) throw new Error("useConfirm must be used inside <ConfirmProvider>");
  return ctx.confirm;
}

/** Confirmación de cancelar con mensaje de advertencia (amarillo). Retorna una función que al llamarla muestra el cartel y, si el usuario confirma, ejecuta onCancel. */
export function useConfirmCancel(onCancel: () => void) {
  const confirm = useConfirm();
  return useCallback(async (eventOrReason?: unknown) => {
    const reason =
      eventOrReason === "header-close" || eventOrReason === "escape"
        ? eventOrReason
        : undefined;

    if (reason === "header-close" || reason === "escape") {
      onCancel();
      return;
    }
    const ok = await confirm({
      variant: "warning",
      title: CONFIRM_CANCELAR_TITULO,
      message: CONFIRM_CANCELAR_MENSAJE,
      confirmLabel: CONFIRM_CANCELAR_LABEL,
    });
    if (ok) onCancel();
  }, [confirm, onCancel]);
}

// ── Provider ─────────────────────────────────────────────────────────────────

export function ConfirmProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [opts, setOpts] = useState<ConfirmOptions>({});
  const resolverRef = useRef<Resolver | null>(null);
  const optsRef = useRef<ConfirmOptions>({});

  const finish = useCallback((result: boolean, dontAskAgain?: boolean) => {
    setOpen(false);
    if (result && dontAskAgain && optsRef.current.dontAskAgainKey) {
      try {
        localStorage.setItem(optsRef.current.dontAskAgainKey, "1");
      } catch (_) {}
    }
    const resolve = resolverRef.current;
    resolverRef.current = null;
    resolve?.(result);
  }, []);

  const handleConfirm = useCallback(
    (dontAskAgain?: boolean) => finish(true, dontAskAgain),
    [finish],
  );
  const handleCancel = useCallback(() => finish(false), [finish]);

  const confirm = useCallback((options: ConfirmOptions): Promise<boolean> => {
    return new Promise<boolean>((resolve) => {
      if (resolverRef.current) {
        const previous = resolverRef.current;
        resolverRef.current = null;
        previous(false);
      }
      resolverRef.current = resolve;
      optsRef.current = options;
      setOpts(options);
      setOpen(true);
    });
  }, []);

  useEffect(() => {
    if (!open) return;
    lockModalScroll();
    return () => unlockModalScroll();
  }, [open]);

  useEffect(() => {
    return () => {
      const pending = resolverRef.current;
      resolverRef.current = null;
      pending?.(false);
    };
  }, []);

  return (
    <ConfirmContext.Provider value={{ confirm }}>
      {children}
      {open &&
        createPortal(
          <ConfirmDialogUI
            opts={opts}
            onConfirm={handleConfirm}
            onCancel={handleCancel}
          />,
          document.body
        )}
    </ConfirmContext.Provider>
  );
}

// ── Íconos por tipo (estilo MsgBox) ───────────────────────────────────────────

function IcoAlert() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
      <line x1="12" y1="9" x2="12" y2="13"/>
      <line x1="12" y1="17" x2="12.01" y2="17"/>
    </svg>
  );
}

function IcoQuestion() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/>
      <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/>
      <line x1="12" y1="17" x2="12.01" y2="17"/>
    </svg>
  );
}

// ── UI del diálogo ───────────────────────────────────────────────────────────

interface ConfirmDialogUIProps {
  opts: ConfirmOptions;
  onConfirm: (dontAskAgain?: boolean) => void;
  onCancel: () => void;
}

function ConfirmDialogUI({ opts, onConfirm, onCancel }: ConfirmDialogUIProps) {
  const {
    title = CONFIRM_ELIMINAR_TITULO,
    message = CONFIRM_ELIMINAR_MENSAJE,
    confirmLabel = CONFIRM_ELIMINAR_LABEL,
    cancelLabel = "Cancelar",
    variant = "danger",
    dontAskAgainKey,
  } = opts;

  const [dontAskAgain, setDontAskAgain] = useState(false);
  const confirmBtnRef = useRef<HTMLButtonElement>(null);
  const cancelBtnRef = useRef<HTMLButtonElement>(null);
  useEffect(() => { cancelBtnRef.current?.focus(); }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopImmediatePropagation();
      e.preventDefault();
      onCancel();
    };
    document.addEventListener("keydown", handler, true);
    return () => document.removeEventListener("keydown", handler, true);
  }, [onCancel]);

  const btnClass = `${styles.confirmBtn} ${styles[variant]}`;
  const isQuestion = variant === "primary";
  const iconVariantClass = styles[`icon_${variant}`];

  return (
    <div
      className={styles.overlay}
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="confirm-title"
      aria-describedby="confirm-desc"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div className={styles.panel}>
        <div className={styles.main}>
          <div className={`${styles.icon} ${iconVariantClass}`}>
            {isQuestion ? <IcoQuestion /> : <IcoAlert />}
          </div>

          <div className={styles.body}>
            <h2 id="confirm-title" className={styles.title}>{title}</h2>
            <p id="confirm-desc" className={styles.message}>{message}</p>
            {dontAskAgainKey && (
              <label className={`${styles.dontAskAgain} ${styles[`dontAskAgain_${variant}`]}`}>
                <input
                  type="checkbox"
                  checked={dontAskAgain}
                  onChange={(e) => setDontAskAgain(e.target.checked)}
                />
                <span>No volver a preguntar</span>
              </label>
            )}
          </div>
        </div>

        <div className={styles.actions}>
          <button
            ref={cancelBtnRef}
            type="button"
            className={styles.cancelBtn}
            onClick={onCancel}
          >
            {cancelLabel}
          </button>
          <button
            ref={confirmBtnRef}
            type="button"
            className={btnClass}
            onClick={() => onConfirm(dontAskAgain)}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
