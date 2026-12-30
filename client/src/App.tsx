import { lazy, Suspense } from "react";
import { Routes, Route, Navigate, useParams } from "react-router-dom";
import { ProtectedLayout } from "./components/ProtectedLayout";
import { Login } from "./pages/Login";
import { RecuperarClave } from "./pages/RecuperarClave";
import { useUser } from "./contexts/UserContext";
import { resources, type Resource } from "./components/LayoutMenu";
import "./styles/admin.css";
const Repartos = lazy(() => import("./pages/Repartos"));
const RepartoForm = lazy(() => import("./pages/RepartoForm"));
function RepartoPage({ form = false }: { form?: boolean }) {
  const user = useUser();
  const { id } = useParams();
  if (!user?.codigosPermiso.includes("repartos.leer"))
    return <p>Sin permiso para acceder.</p>;
  return form ? <RepartoForm key={id} /> : <Repartos />;
}
const List = lazy(() => import("./pages/AdminList"));
const Form = lazy(() => import("./pages/AdminForm"));
function Page({ kind, form = false }: { kind: Resource; form?: boolean }) {
  const user = useUser();
  if (!user?.codigosPermiso.includes(kind + ".leer"))
    return <p>Sin permiso para acceder.</p>;
  return form ? <Form kind={kind} /> : <List kind={kind} />;
}
function Home() {
  const user = useUser();
  if (user?.codigosPermiso.includes("repartos.leer"))
    return <Navigate to="/repartos" replace />;
  return (
    <section className="wb-panel">
      <small>
        {import.meta.env.VITE_APP_NAME} · {user?.rolNombre}
      </small>
      <h1>Hola, {user?.nombre}</h1>
      <p>Elegí una opción del menú para empezar.</p>
    </section>
  );
}
export default function App() {
  return (
    <Suspense fallback={<p>Cargando…</p>}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/recuperar-clave" element={<RecuperarClave />} />
        <Route element={<ProtectedLayout />}>
          <Route index element={<Home />} />
          <Route path="repartos" element={<RepartoPage />} />
          <Route path="repartos/:id" element={<RepartoPage form />} />
          {(Object.keys(resources) as Resource[]).map((k) => (
            <Route key={k} path={"sistema/" + k}>
              <Route index element={<Page kind={k} />} />
              <Route path=":id" element={<Page kind={k} form />} />
            </Route>
          ))}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
