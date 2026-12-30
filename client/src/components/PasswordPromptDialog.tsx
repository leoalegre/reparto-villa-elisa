/**
 * PasswordPromptDialog — prompt reutilizable para ingresar una clave.
 *
 *   const promptPassword = usePasswordPrompt();
 *   const clave = await promptPassword({ title: "Confirmar", message: "Ingresá la clave." });
 *   if (!clave) return;
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import styles from "./PasswordPromptDialog.module.css";
import {
  PASSWORD_PROMPT_CONFIRM_LABEL,
  PASSWORD_PROMPT_DEFAULT_MESSAGE,
  PASSWORD_PROMPT_DEFAULT_TITLE,
  PASSWORD_PROMPT_FIELD_LABEL,
} from "../utils/constantes";

export interface PasswordPromptOptions {
  title?: string;
  message?: string;
  confirmLabel?: string;
}

type Resolver = (value: string | null) => void;

interface PasswordPromptContextValue {
  promptPassword: (opts?: PasswordPromptOptions) => Promise<string | null>;
}

const PasswordPromptContext = createContext<PasswordPromptContextValue | null>(null);

export function usePasswordPrompt() {
  const ctx = useContext(PasswordPromptContext);
  if (!ctx) throw new Error("usePasswordPrompt must be used inside <PasswordPromptProvider>");
  return ctx.promptPassword;
}

export function PasswordPromptProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [opts, setOpts] = useState<PasswordPromptOptions>({});
  const resolverRef = useRef<Resolver | null>(null);

  const finish = useCallback((value: string | null) => {
    setOpen(false);
    resolverRef.current?.(value);
    resolverRef.current = null;
  }, []);

  const handleConfirm = useCallback((clave: string) => finish(clave), [finish]);
  const handleCancel = useCallback(() => finish(null), [finish]);

  const promptPassword = useCallback((options: PasswordPromptOptions = {}): Promise<string | null> => {
    return new Promise<string | null>((resolve) => {
      resolverRef.current = resolve;
      requestAnimationFrame(() => {
        setOpts(options);
        setOpen(true);
      });
    });
  }, []);

  return (
    <PasswordPromptContext.Provider value={{ promptPassword }}>
      {children}
      {open &&
        createPortal(
          <PasswordPromptDialogUI opts={opts} onConfirm={handleConfirm} onCancel={handleCancel} />,
          document.body,
        )}
    </PasswordPromptContext.Provider>
  );
}

interface PasswordPromptDialogUIProps {
  opts: PasswordPromptOptions;
  onConfirm: (clave: string) => void;
  onCancel: () => void;
}

function IcoLock() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}

function PasswordPromptDialogUI({ opts, onConfirm, onCancel }: PasswordPromptDialogUIProps) {
  const {
    title = PASSWORD_PROMPT_DEFAULT_TITLE,
    message = PASSWORD_PROMPT_DEFAULT_MESSAGE,
    confirmLabel = PASSWORD_PROMPT_CONFIRM_LABEL,
  } = opts;

  const [clave, setClave] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    document.addEventListener("keydown", handler);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handler);
      document.body.style.overflow = "";
      setShowPassword(false);
    };
  }, [onCancel]);

  function handleConfirm() {
    const trimmed = clave.trim();
    if (!trimmed) return;
    onConfirm(trimmed);
  }

  return (
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-labelledby="password-prompt-title"
      aria-describedby="password-prompt-desc"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div className={styles.panel}>
        <div className={styles.main}>
          <div className={styles.icon}>
            <IcoLock />
          </div>
          <div className={styles.body}>
            <h2 id="password-prompt-title" className={styles.title}>
              {title}
            </h2>
            <p id="password-prompt-desc" className={styles.message}>
              {message}
            </p>
          </div>
        </div>

        <div className={styles.fieldWrap}>
          <label className={styles.fieldLabel} htmlFor="password-prompt-input">
            {PASSWORD_PROMPT_FIELD_LABEL}
          </label>
          <input
            ref={inputRef}
            id="password-prompt-input"
            type={showPassword ? "text" : "password"}
            value={clave}
            onChange={(e) => setClave(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleConfirm();
              }
            }}
            autoComplete="new-password"
            className={styles.input}
          />
          <label className={styles.showPassword}>
            <input
              type="checkbox"
              checked={showPassword}
              onChange={(e) => setShowPassword(e.target.checked)}
              aria-label="Ver contraseña"
            />
            <span>Ver contraseña</span>
          </label>
        </div>

        <div className={styles.actions}>
          <button type="button" className={styles.cancelBtn} onClick={onCancel}>
            Cancelar
          </button>
          <button
            type="button"
            className={styles.confirmBtn}
            onClick={handleConfirm}
            disabled={!clave.trim()}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
