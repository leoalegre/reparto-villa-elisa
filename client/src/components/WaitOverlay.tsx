/**
 * WaitOverlay — “Aguarde” bloqueante tipo barra de estado (VB.NET).
 *
 * Uso como utilidad (igual que Toast / Confirm):
 *   const { showWait, hideWait } = useWait();
 *   showWait("Exportando...");
 *   try {
 *     await exportar();
 *   } finally {
 *     hideWait();
 *   }
 *
 * El provider (<WaitProvider>) debe envolver la app (en main.tsx).
 */

import { createContext, useContext, useRef, useState, useCallback } from "react";
import { createPortal } from "react-dom";
import styles from "./WaitOverlay.module.css";

interface WaitContextValue {
  showWait: (message?: string) => void;
  hideWait: () => void;
}

const WaitContext = createContext<WaitContextValue | null>(null);

export function useWait() {
  const ctx = useContext(WaitContext);
  if (!ctx) throw new Error("useWait must be used inside <WaitProvider>");
  return ctx;
}

const DEFAULT_MESSAGE = "Aguarde...";

export function WaitProvider({ children }: { children: React.ReactNode }) {
  const [visible, setVisible] = useState(false);
  const [message, setMessage] = useState(DEFAULT_MESSAGE);
  const countRef = useRef(0);

  const showWait = useCallback((msg?: string) => {
    countRef.current += 1;
    setMessage(msg?.trim() || DEFAULT_MESSAGE);
    setVisible(true);
  }, []);

  const hideWait = useCallback(() => {
    countRef.current = Math.max(0, countRef.current - 1);
    if (countRef.current === 0) setVisible(false);
  }, []);

  return (
    <WaitContext.Provider value={{ showWait, hideWait }}>
      {children}
      {visible &&
        createPortal(
          <div className={styles.overlay} role="status" aria-live="polite" aria-busy="true">
            <div className={styles.bar}>
              <div className={styles.spinner} aria-hidden />
              <span className={styles.message}>{message}</span>
            </div>
          </div>,
          document.body,
        )}
    </WaitContext.Provider>
  );
}
