import { ArrowRight, Eye, EyeOff, LockKeyhole, UserRound } from "lucide-react";
import { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { BrandLogoFrame } from "../components/BrandLogoFrame";
import { useAuth } from "../lib/hooks/useAuth";
import { loginSchema } from "../schemas/auth";
import {
  clearFieldError,
  getZodFieldErrors,
  type FieldErrors,
} from "../utils/zodFieldErrors";
import styles from "./Login.module.css";

export function Login() {
  const auth = useAuth();
  const [usuario, setUsuario] = useState("");
  const [clave, setClave] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const from =
    (location.state as { from?: { pathname: string } })?.from?.pathname || "/";
  const mensajeExito = (location.state as { mensaje?: string })?.mensaje;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = loginSchema.safeParse({ usuario, clave });
    if (!parsed.success) {
      setFieldErrors(getZodFieldErrors(parsed.error));
      setError("");
      return;
    }
    setFieldErrors({});
    setError("");
    setLoading(true);
    try {
      await auth.login(parsed.data.usuario, parsed.data.clave);
      // Breve pausa para que el navegador persista la cookie antes de navegar y llamar a /me.
      await new Promise((r) => setTimeout(r, 80));
      navigate(from, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al iniciar sesión.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.card}>
        <div className={styles.left}>
          <div className={styles.intro}>
            <span>SUCURSAL VILLA ELISA</span>
            <h1>Repartos</h1>
            <p>Organizá las entregas del día y prepará tu recorrido.</p>
          </div>
          <svg
            className={styles.route}
            viewBox="0 0 480 320"
            fill="none"
            aria-hidden
          >
            <defs>
              <pattern
                id="streets"
                width="83"
                height="61"
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(-32)"
              >
                <rect width="78" height="56" rx="4" fill="#eeeae0" />
              </pattern>
            </defs>
            <rect width="480" height="320" fill="url(#streets)" />
            <path
              d="M-30 296L510 -41M-10 46L173 338"
              stroke="#fff"
              strokeWidth="15"
            />
            <path
              d="M54 250l122 -76 -33 -53 106 -66 71 114 96 -60"
              stroke="#fff"
              strokeWidth="13"
              strokeLinejoin="round"
            />
            <path
              d="M54 250l122 -76 -33 -53 106 -66 71 114 96 -60"
              stroke="#333946"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {[
              [54, 250],
              [143, 121],
              [320, 169],
            ].map(([x, y], i) => (
              <g key={i}>
                <circle
                  cx={x}
                  cy={y}
                  r="10"
                  fill="#fff"
                  stroke="#333946"
                  strokeWidth="5"
                />
                <circle cx={x} cy={y} r="4" fill="#eebd31" />
              </g>
            ))}
            <g transform="translate(416 109)">
              <path
                d="M0 0Q-26 -27 -26 -42a26 26 0 1 1 52 0Q26 -27 0 0"
                fill="#eebd31"
                stroke="white"
                strokeWidth="4"
              />
              <circle cy="-42" r="9" fill="#242832" />
            </g>
          </svg>
        </div>
        <div className={styles.right}>
          <BrandLogoFrame variant="login" />
          <p className={styles.eyebrow}>Repartos · Villa Elisa</p>
          <h2 className={styles.formTitle}>Iniciar sesión</h2>
          <form onSubmit={handleSubmit} className={styles.form} noValidate>
            {mensajeExito && (
              <div className={styles.success} role="status">
                {mensajeExito}
              </div>
            )}
            {error && (
              <div className={styles.error} role="alert">
                {error}
              </div>
            )}
            <label className={styles.label}>
              Usuario
              <span className={styles.field}>
                <UserRound size={18} />
                <input
                  type="text"
                  value={usuario}
                  onChange={(e) => {
                    setUsuario(e.target.value);
                    setFieldErrors((prev) => clearFieldError(prev, "usuario"));
                    if (error) setError("");
                  }}
                  autoComplete="username"
                  required
                  className={styles.input}
                  aria-invalid={Boolean(fieldErrors.usuario)}
                  aria-describedby={
                    fieldErrors.usuario ? "usuario-error" : undefined
                  }
                  placeholder="Tu usuario"
                />
              </span>
              {fieldErrors.usuario && (
                <span id="usuario-error" className={styles.error}>
                  {fieldErrors.usuario}
                </span>
              )}
            </label>
            <div className={styles.label}>
              <label htmlFor="clave">Contraseña</label>
              <span className={styles.field}>
                <LockKeyhole size={18} />
                <input
                  id="clave"
                  type={showPassword ? "text" : "password"}
                  value={clave}
                  onChange={(e) => {
                    setClave(e.target.value);
                    setFieldErrors((prev) => clearFieldError(prev, "clave"));
                    if (error) setError("");
                  }}
                  autoComplete="current-password"
                  required
                  className={styles.input}
                  aria-invalid={Boolean(fieldErrors.clave)}
                  aria-describedby={
                    fieldErrors.clave ? "clave-error" : undefined
                  }
                  placeholder="Tu contraseña"
                />
                <button
                  type="button"
                  aria-label={
                    showPassword ? "Ocultar contraseña" : "Ver contraseña"
                  }
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </span>
              {fieldErrors.clave && (
                <span id="clave-error" className={styles.error}>
                  {fieldErrors.clave}
                </span>
              )}
            </div>
            <button type="submit" disabled={loading} className={styles.submit}>
              {loading ? "Ingresando…" : "Ingresar"} <ArrowRight size={18} />
            </button>
            <p className={styles.supportLink}>
              <Link to="/recuperar-clave" className={styles.link}>
                Olvidé mi contraseña
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
