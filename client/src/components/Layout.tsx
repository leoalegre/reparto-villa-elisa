import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useLocation, useNavigate } from "react-router-dom";
import { useUser } from "../contexts/UserContext";
import { useAuth } from "../lib/hooks/useAuth";
import { useConfirm } from "./ConfirmDialog";
import { getVisibleMenuGroups } from "./LayoutMenu";
import { LayoutSidebar } from "./LayoutSidebar";
import { LayoutResponsiveNav } from "./LayoutResponsiveNav";
import { Breadcrumbs } from "./Breadcrumbs";
import s from "./PostalLayout.module.css";
export function Layout({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const user = useUser(),
    cache = useQueryClient(),
    navigate = useNavigate(),
    location = useLocation(),
    confirm = useConfirm(),
    auth = useAuth();
  const groups = getVisibleMenuGroups(user);
  async function handleLogout() {
    const ok = await confirm({
      title: "Cerrar sesión",
      message: "¿Querés cerrar la sesión?",
      confirmLabel: "Cerrar sesión",
      variant: "primary",
    });
    if (!ok) return;
    try {
      await auth.logout();
    } catch {
      window.alert("No se pudo cerrar la sesión. Reintentá.");
      return;
    }
    cache.clear();
    navigate("/login", { replace: true });
  }

  const nav = { user, groups, onLogout: handleLogout };
  return (
    <div className={s.shell} data-collapsed={collapsed}>
      <LayoutSidebar
        {...nav}
        collapsed={collapsed}
        onToggle={() => setCollapsed((value) => !value)}
      />
      <LayoutResponsiveNav {...nav} />
      <main className={s.main}>
        <div className={s.crumbs}>
          <Breadcrumbs />
        </div>
        <div key={location.pathname}>{children}</div>
      </main>
    </div>
  );
}
