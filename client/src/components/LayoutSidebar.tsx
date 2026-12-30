import { NavLink, Link } from "react-router-dom";
import {
  Route,
  PackagePlus,
  Users,
  ShieldCheck,
  Boxes,
  KeyRound,
  PanelsTopLeft,
  LogOut,
  House,
  ChevronLeft,
  type LucideIcon,
} from "lucide-react";
import type { User } from "../api/types";
import { LayoutBrandLogo } from "./LayoutBrandLogo";
import { Tooltip } from "./ui/Tooltip";
import symbol from "./logo-simbolo.svg";
import type { NavGroupDef, NavItemDef } from "./LayoutConstants";
import s from "./PostalLayout.module.css";
export type NavProps = {
  user: User | null | undefined;
  groups: NavGroupDef[];
  onLogout: () => Promise<void>;
};
const icons: Record<string, LucideIcon> = {
  repartos: Route,
  nuevo: PackagePlus,
  usuarios: Users,
  roles: ShieldCheck,
  modulos: Boxes,
  funciones: KeyRound,
  vistas: PanelsTopLeft,
};
export function Destino({
  item,
  close,
  compact = false,
}: {
  item: NavItemDef;
  close?: () => void;
  compact?: boolean;
}) {
  const Icon = icons[item.to.split("/").pop() ?? ""] ?? House;
  const link = (
    <NavLink
      className={s.dest}
      onClick={close}
      to={item.to}
      end={item.end}
      aria-label={compact ? item.label : undefined}
    >
      <Icon size={compact ? 21 : 19} aria-hidden />
      {!compact && item.label}
    </NavLink>
  );
  return compact ? (
    <Tooltip placement="right" content={item.label}>
      {link}
    </Tooltip>
  ) : (
    link
  );
}
export function Cuenta({
  user,
  onLogout,
  compact = false,
}: Pick<NavProps, "user" | "onLogout"> & { compact?: boolean }) {
  return (
    <div className={s.user}>
      <span className={s.avatar} title={user?.nombre}>
        {user?.nombre.slice(0, 1)}
      </span>
      {!compact && (
        <div>
          <strong>{user?.nombre}</strong>
          <small>{user?.rolNombre}</small>
        </div>
      )}
      <Tooltip content="Cerrar sesión" placement={compact ? "right" : "top"}>
        <button type="button" aria-label="Cerrar sesión" onClick={onLogout}>
          <LogOut size={18} aria-hidden />
        </button>
      </Tooltip>
    </div>
  );
}
export function LayoutSidebar({
  user,
  groups,
  onLogout,
  collapsed,
  onToggle,
}: NavProps & { collapsed: boolean; onToggle: () => void }) {
  const toggleLabel = collapsed ? "Desplegar menú" : "Plegar menú";
  return (
    <aside className={s.rail}>
      <div className={s.brandRow}>
        <Link className={s.brand} to="/" aria-label="Inicio · Correo Argentino">
          {collapsed ? (
            <img className={s.symbol} src={symbol} alt="Correo Argentino" />
          ) : (
            <>
              <LayoutBrandLogo />
              <span>Villa Elisa</span>
            </>
          )}
        </Link>
        <button
          type="button"
          className={s.toggle}
          onClick={onToggle}
          aria-controls="menu-principal"
          aria-expanded={!collapsed}
          aria-label={toggleLabel}
          title={toggleLabel}
        >
          <ChevronLeft size={17} strokeWidth={2.25} aria-hidden />
        </button>
      </div>
      <nav id="menu-principal" aria-label="Principal">
        {groups.map((g) => (
          <section key={g.label}>
            {!collapsed && <h2>{g.label}</h2>}
            {g.items.map((item) => (
              <Destino key={item.to} item={item} compact={collapsed} />
            ))}
          </section>
        ))}
      </nav>
      <Cuenta user={user} onLogout={onLogout} compact={collapsed} />
    </aside>
  );
}
