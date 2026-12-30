import { ArrowLeft, KeyRound, Send, RefreshCw } from "lucide-react";
import { BrandLogoFrame } from "../components/BrandLogoFrame";
import { useState } from "react";
import { useSearchParams, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../lib/hooks/useAuth";
import {
  recuperarSolicitarSchema,
  recuperarResetearSchema,
} from "../schemas/auth";
import {
  clearFieldError,
  getZodFieldErrors,
  type FieldErrors,
} from "../utils/zodFieldErrors";
import styles from "./Login.module.css";

export function RecuperarClave() {
  const auth = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token") ?? "";
  const isResetear = token.length > 0;

  const [usuario, setUsuario] = useState("");
  const [email, setEmail] = useState("");
  const [claveNueva, setClaveNueva] = useState("");
  const [claveConfirmar, setClaveConfirmar] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [mensaje, setMensaje] = useState<{
    tipo: "ok" | "error";
    texto: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [solicitarErrors, setSolicitarErrors] = useState<FieldErrors>({});
  const [resetErrors, setResetErrors] = useState<FieldErrors>({});

  async function handleSolicitar(e: React.FormEvent) {
    e.preventDefault();
    const parsed = recuperarSolicitarSchema.safeParse({ usuario, email });
    if (!parsed.success) {
      setSolicitarErrors(getZodFieldErrors(parsed.error));
      setMensaje({
        tipo: "error",
        texto: parsed.error.issues[0]?.message ?? "Indicá tu usuario o email.",
      });
      return;
    }
    setSolicitarErrors({});
    setMensaje(null);
    setLoading(true);
    try {
      const res = await auth.recuperarSolicitar({
        usuario: parsed.data.usuario?.trim() || undefined,
        email: parsed.data.email?.trim() || undefined,
      });
      setMensaje({ tipo: "ok", texto: res.mensaje });
    } catch (err) {
      setMensaje({
        tipo: "error",
        texto: err instanceof Error ? err.message : "Error al solicitar.",
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleResetear(e: React.FormEvent) {
    e.preventDefault();
    const parsed = recuperarResetearSchema.safeParse({
      claveNueva,
      claveConfirmar,
    });
    if (!parsed.success) {
      setResetErrors(getZodFieldErrors(parsed.error));
      setMensaje({
        tipo: "error",
        texto:
          parsed.error.issues[0]?.message ?? "Revisá los datos ingresados.",
      });
      return;
    }
    setResetErrors({});
    setMensaje(null);
    setLoading(true);
    try {
      await auth.recuperarResetear(token, parsed.data.claveNueva);
      navigate("/login", {
        replace: true,
        state: { mensaje: "Contraseña actualizada. Ya podés iniciar sesión." },
      });
    } catch (err) {
      setMensaje({
        tipo: "error",
        texto: err instanceof Error ? err.message : "Error al actualizar.",
      });
    } finally {
      setLoading(false);
    }
  }

  function sugerirContraseña() {
    const minusculas = "abcdefghjkmnpqrstuvwxyz";
    const mayusculas = "ABCDEFGHJKMNPQRSTUVWXYZ";
    const numeros = "23456789";
    const todos = minusculas + mayusculas + numeros;
    const chars: string[] = [];
    chars.push(minusculas[Math.floor(Math.random() * minusculas.length)]);
    chars.push(mayusculas[Math.floor(Math.random() * mayusculas.length)]);
    chars.push(numeros[Math.floor(Math.random() * numeros.length)]);
    for (let i = 0; i < 9; i++) {
      chars.push(todos[Math.floor(Math.random() * todos.length)]);
    }
    for (let i = chars.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [chars[i], chars[j]] = [chars[j], chars[i]];
    }
    const sugerida = chars.join("");
    setClaveNueva(sugerida);
    setClaveConfirmar(sugerida);
    setShowPassword(true);
  }

  /* Reglas validadas en cliente */
  const cumpleLongitud = claveNueva.length >= 8;
  const cumpleLetra = /[a-zA-Z]/.test(claveNueva);
  const cumpleNumero = /[0-9]/.test(claveNueva);
  const cumpleCoinciden =
    claveNueva.length > 0 && claveNueva === claveConfirmar;

  if (isResetear) {
    return (
      <div className={styles.wrap}>
        <div className={styles.resetCard}>
          <div className={`${styles.right} ${styles.fullWidthPane}`}>
            <BrandLogoFrame variant="login" />
            <p className={styles.formTitle}>Nueva contraseña</p>
            <form onSubmit={handleResetear} className={styles.form} noValidate>
              {mensaje && (
                <div
                  className={
                    mensaje.tipo === "ok" ? styles.success : styles.error
                  }
                  role="alert"
                >
                  {mensaje.texto}
                </div>
              )}
              <label className={styles.label}>
                Nueva contraseña
                <input
                  type={showPassword ? "text" : "password"}
                  value={claveNueva}
                  onChange={(e) => {
                    setClaveNueva(e.target.value);
                    setResetErrors((prev) =>
                      clearFieldError(prev, "claveNueva"),
                    );
                  }}
                  autoComplete="new-password"
                  required
                  minLength={8}
                  className={`${styles.input}${resetErrors.claveNueva ? ` ${styles.inputError ?? ""}` : ""}`}
                  aria-invalid={Boolean(resetErrors.claveNueva)}
                  aria-describedby={
                    resetErrors.claveNueva ? "claveNueva-error" : undefined
                  }
                  placeholder="Mínimo 8 caracteres, números y letras"
                />
                {resetErrors.claveNueva && (
                  <span id="claveNueva-error" className={styles.error}>
                    {resetErrors.claveNueva}
                  </span>
                )}
              </label>
              <label className={styles.label}>
                Confirmar contraseña
                <input
                  type={showPassword ? "text" : "password"}
                  value={claveConfirmar}
                  onChange={(e) => {
                    setClaveConfirmar(e.target.value);
                    setResetErrors((prev) =>
                      clearFieldError(prev, "claveConfirmar"),
                    );
                  }}
                  autoComplete="new-password"
                  required
                  className={`${styles.input}${resetErrors.claveConfirmar ? ` ${styles.inputError ?? ""}` : ""}`}
                  aria-invalid={Boolean(resetErrors.claveConfirmar)}
                  aria-describedby={
                    resetErrors.claveConfirmar
                      ? "claveConfirmar-error"
                      : undefined
                  }
                />
                {resetErrors.claveConfirmar && (
                  <span id="claveConfirmar-error" className={styles.error}>
                    {resetErrors.claveConfirmar}
                  </span>
                )}
              </label>
              <button
                type="button"
                onClick={sugerirContraseña}
                className={styles.suggestBtn}
                aria-label="Generar contraseña segura aleatoria"
              >
                <RefreshCw size={16} /> Sugerir contraseña
              </button>
              <label className={styles.showPassword}>
                <input
                  type="checkbox"
                  checked={showPassword}
                  onChange={(e) => setShowPassword(e.target.checked)}
                  aria-label="Ver contraseña"
                />
                <span>Ver contraseña</span>
              </label>
              <button
                type="submit"
                disabled={loading}
                className={styles.submit}
              >
                <KeyRound size={16} />
                {loading ? "Actualizando..." : "Actualizar contraseña"}
              </button>
            </form>
            <div
              className={styles.securityGuide}
              role="status"
              aria-live="polite"
            >
              <p className={styles.securityGuideTitle}>
                Para que el sistema acepte tu contraseña:
              </p>
              <ul className={styles.securityGuideList}>
                <li className={cumpleLongitud ? styles.securityGuideOk : ""}>
                  {cumpleLongitud ? "✓" : "○"} Mínimo 8 caracteres
                </li>
                <li className={cumpleLetra ? styles.securityGuideOk : ""}>
                  {cumpleLetra ? "✓" : "○"} Al menos una letra
                </li>
                <li className={cumpleNumero ? styles.securityGuideOk : ""}>
                  {cumpleNumero ? "✓" : "○"} Al menos un número
                </li>
                <li className={cumpleCoinciden ? styles.securityGuideOk : ""}>
                  {cumpleCoinciden ? "✓" : "○"} Las contraseñas coinciden
                </li>
                <li className={styles.securityGuideTip}>
                  <span className={styles.securityGuideIcon}>ℹ</span> No uses
                  contraseñas comunes o que hayan aparecido en filtraciones de
                  datos (ej. 123456, password, tu nombre).
                </li>
              </ul>
            </div>
            <p className={styles.backLinkWrap}>
              <Link to="/login" className={styles.link}>
                <ArrowLeft size={15} /> Volver al ingreso
              </Link>
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.resetCard}>
        <div className={`${styles.right} ${styles.fullWidthPane}`}>
          <BrandLogoFrame variant="login" />
          <p className={styles.formTitle}>Recuperar contraseña</p>
          <form onSubmit={handleSolicitar} className={styles.form} noValidate>
            {mensaje && (
              <div
                className={
                  mensaje.tipo === "ok" ? styles.success : styles.error
                }
                role="alert"
              >
                {mensaje.texto}
              </div>
            )}
            <label className={styles.label}>
              Usuario
              <input
                type="text"
                value={usuario}
                onChange={(e) => {
                  setUsuario(e.target.value);
                  setSolicitarErrors((prev) =>
                    clearFieldError(prev, "usuario"),
                  );
                  setSolicitarErrors((prev) => clearFieldError(prev, "form"));
                }}
                className={`${styles.input}${solicitarErrors.usuario || solicitarErrors.form ? ` ${styles.inputError ?? ""}` : ""}`}
                aria-invalid={Boolean(
                  solicitarErrors.usuario || solicitarErrors.form,
                )}
                aria-describedby={
                  solicitarErrors.usuario || solicitarErrors.form
                    ? "usuario-error"
                    : undefined
                }
                placeholder="Tu usuario"
              />
              {(solicitarErrors.usuario || solicitarErrors.form) && (
                <span id="usuario-error" className={styles.error}>
                  {solicitarErrors.usuario ?? solicitarErrors.form}
                </span>
              )}
            </label>
            <label className={styles.label}>
              <span>Email (alternativo)</span>
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setSolicitarErrors((prev) => clearFieldError(prev, "email"));
                  setSolicitarErrors((prev) => clearFieldError(prev, "form"));
                }}
                className={`${styles.input}${solicitarErrors.email || solicitarErrors.form ? ` ${styles.inputError ?? ""}` : ""}`}
                aria-invalid={Boolean(
                  solicitarErrors.email || solicitarErrors.form,
                )}
                aria-describedby={
                  solicitarErrors.email || solicitarErrors.form
                    ? "email-error"
                    : undefined
                }
                placeholder="O tu email"
              />
              {(solicitarErrors.email || solicitarErrors.form) && (
                <span id="email-error" className={styles.error}>
                  {solicitarErrors.email ?? solicitarErrors.form}
                </span>
              )}
            </label>
            <p className={styles.hint}>
              Indicá usuario o email. Si existe una cuenta activa, recibirás
              instrucciones.
            </p>
            <button type="submit" disabled={loading} className={styles.submit}>
              <Send size={16} />
              {loading ? "Enviando..." : "Enviar"}
            </button>
          </form>
          <p className={styles.backLinkWrap}>
            <Link to="/login" className={styles.link}>
              <ArrowLeft size={15} /> Volver al ingreso
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
