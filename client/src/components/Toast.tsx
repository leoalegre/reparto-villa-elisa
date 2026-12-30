import { useEffect, useRef, createContext, useContext, useState, useCallback } from "react";
import { createPortal } from "react-dom";
import styles from "./Toast.module.css";
import { Tooltip } from "./ui/Tooltip";
import {
  MSG_REGISTRADO_TITULO,
  MSG_REGISTRADO_MENSAJE,
  MSG_MODIFICADO_TITULO,
  MSG_MODIFICADO_MENSAJE,
  MSG_ELIMINADO_TITULO,
  MSG_ELIMINADO_MENSAJE,
  MSG_ERROR_TITULO,
  MSG_ERROR_DEFAULT,
  ENTIDAD_DEFAULT,
} from "../utils/constantes";

// ── Tipos ────────────────────────────────────────────────────────────────────

export type ToastType = "success" | "edit" | "delete" | "error" | "info";

export interface ToastMessage {
  id: number;
  type: ToastType;
  title: string;
  message?: string;
}

type ToastPhase = "enter" | "idle" | "exit";

const TOAST_VISIBLE_MS = 3800;
const TOAST_EXIT_MS = 260;
const TOAST_ENTER_MS = 280;

// ── Context ──────────────────────────────────────────────────────────────────

interface ToastContextValue {
  showToast: (type: ToastType, title: string, message?: string) => void;
  /** Atajos rápidos */
  toastRegistro:  (entity?: string) => void;
  toastModificado:(entity?: string) => void;
  toastEliminado: (entity?: string) => void;
  toastError:     (msg?: string)    => void;
  toastSuccess:   (msg?: string)    => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside <ToastProvider>");
  return ctx;
}

// ── Provider ─────────────────────────────────────────────────────────────────

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [current, setCurrent] = useState<ToastMessage | null>(null);
  const [phase, setPhase] = useState<ToastPhase>("idle");
  const queueRef = useRef<ToastMessage[]>([]);
  const counter = useRef(0);
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());
  const currentRef = useRef<ToastMessage | null>(null);
  const phaseRef = useRef<ToastPhase>("idle");
  const presentNextRef = useRef<() => void>(() => {});
  const dismissRef = useRef<(id: number) => void>(() => {});

  const trackTimer = useCallback((fn: () => void, ms: number) => {
    const timer = setTimeout(() => {
      timers.current.delete(timer);
      fn();
    }, ms);
    timers.current.add(timer);
  }, []);

  const clearAllTimers = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current.clear();
  }, []);

  const presentNext = useCallback(() => {
    if (currentRef.current || queueRef.current.length === 0) return;
    const next = queueRef.current.shift()!;
    currentRef.current = next;
    setCurrent(next);
    setPhase("enter");
    phaseRef.current = "enter";

    trackTimer(() => {
      setPhase("idle");
      phaseRef.current = "idle";
    }, TOAST_ENTER_MS);

    trackTimer(() => {
      dismissRef.current(next.id);
    }, TOAST_VISIBLE_MS);
  }, [trackTimer]);

  const dismiss = useCallback(
    (id: number) => {
      if (!currentRef.current || currentRef.current.id !== id) return;
      if (phaseRef.current === "exit") return;

      clearAllTimers();
      setPhase("exit");
      phaseRef.current = "exit";

      trackTimer(() => {
        currentRef.current = null;
        setCurrent(null);
        setPhase("idle");
        phaseRef.current = "idle";
        presentNextRef.current();
      }, TOAST_EXIT_MS);
    },
    [clearAllTimers, trackTimer],
  );

  presentNextRef.current = presentNext;
  dismissRef.current = dismiss;

  useEffect(() => {
    return () => {
      clearAllTimers();
    };
  }, [clearAllTimers]);

  const showToast = useCallback(
    (type: ToastType, title: string, message?: string) => {
      const id = ++counter.current;
      queueRef.current.push({ id, type, title, message });
      if (!currentRef.current) {
        presentNextRef.current();
      }
    },
    [],
  );

  const toastRegistro  = useCallback((e = ENTIDAD_DEFAULT) => showToast("success", MSG_REGISTRADO_TITULO, MSG_REGISTRADO_MENSAJE(e)), [showToast]);
  const toastModificado= useCallback((e = ENTIDAD_DEFAULT) => showToast("edit",    MSG_MODIFICADO_TITULO, MSG_MODIFICADO_MENSAJE(e)), [showToast]);
  const toastEliminado = useCallback((e = ENTIDAD_DEFAULT) => showToast("delete",  MSG_ELIMINADO_TITULO, MSG_ELIMINADO_MENSAJE(e)), [showToast]);
  const toastError     = useCallback((msg?: string)   => showToast("error",   MSG_ERROR_TITULO, msg ?? MSG_ERROR_DEFAULT), [showToast]);
  const toastSuccess   = useCallback((msg?: string)   => showToast("success", "Éxito", msg), [showToast]);

  const toastContainer = (
    <ToastContainer toast={current} phase={phase} onDismiss={dismiss} />
  );

  return (
    <ToastContext.Provider value={{ showToast, toastRegistro, toastModificado, toastEliminado, toastError, toastSuccess }}>
      {children}
      {createPortal(toastContainer, document.body)}
    </ToastContext.Provider>
  );
}

// ── Íconos internos ──────────────────────────────────────────────────────────

function IcoSuccess() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="9 12 11 14 15 10"/></svg>;
}
function IcoEdit() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z"/></svg>;
}
function IcoDelete() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>;
}
function IcoError() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>;
}
function IcoClose() {
  return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>;
}

const ICONS: Record<ToastType, React.ReactNode> = {
  success: <IcoSuccess />,
  edit:    <IcoEdit />,
  delete:  <IcoDelete />,
  error:   <IcoError />,
  info:    <IcoSuccess />,
};

// ── Container + Item ─────────────────────────────────────────────────────────

function ToastContainer({
  toast,
  phase,
  onDismiss,
}: {
  toast: ToastMessage | null;
  phase: ToastPhase;
  onDismiss: (id: number) => void;
}) {
  if (!toast) return null;

  const phaseClass =
    phase === "enter" ? styles.toastEnter : phase === "exit" ? styles.toastExit : "";

  return (
    <div className={styles.container} role="region" aria-label="Notificaciones">
      <ToastItem toast={toast} phaseClass={phaseClass} onRemove={onDismiss} />
    </div>
  );
}

function ToastItem({
  toast,
  phaseClass,
  onRemove,
}: {
  toast: ToastMessage;
  phaseClass: string;
  onRemove: (id: number) => void;
}) {
  return (
    <div className={`${styles.toast} ${styles[toast.type]} ${phaseClass}`.trim()} role="alert">
      <div className={styles.icon}>{ICONS[toast.type]}</div>
      <div className={styles.body}>
        <div className={styles.title}>{toast.title}</div>
        {toast.message && <div className={styles.msg}>{toast.message}</div>}
      </div>
      <Tooltip content="Cerrar">
        <button type="button" className={styles.closeBtn} onClick={() => onRemove(toast.id)} aria-label="Cerrar">
          <IcoClose />
        </button>
      </Tooltip>
    </div>
  );
}
