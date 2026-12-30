import { Navigate, Outlet, useLocation } from "react-router-dom";
import { Layout } from "./Layout";
import { UserProvider } from "../contexts/UserContext";
import { useProtectedSession } from "../lib/hooks/useProtectedSession";

export function ProtectedLayout() {
  const { loading, user, refreshSession } = useProtectedSession();
  const location = useLocation();
  if (loading) {
    return <div className="centeredState app-route-fill">Cargando...</div>;
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return (
    <UserProvider value={{ user, refreshSession }}>
      <Layout>
        <Outlet />
      </Layout>
    </UserProvider>
  );
}
