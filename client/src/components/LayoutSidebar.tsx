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
  type LucideIcon,
} from "lucide-react";
import type { User } from "../api/types";
import { LayoutBrandLogo } from "./LayoutBrandLogo";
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
}: {
  item: NavItemDef;
  close?: () => void;
}) {
  const Icon = icons[item.to.split("/").pop() ?? ""] ?? House;
  return (
    <NavLink className={s.dest} onClick={close} to={item.to} end={item.end}>
      <Icon size={19} />
      {item.label}
    </NavLink>
  );
}
export function Cuenta({
  user,
  onLogout,
}: Pick<NavProps, "user" | "onLogout">) {
  return (
    <div className={s.user}>
      <span>{user?.nombre.slice(0, 1)}</span>
      <div>
        <strong>{user?.nombre}</strong>
        <small>{user?.rolNombre}</small>
      </div>
      <button
        type="button"
        aria-label="Cerrar sesión"
        title="Cerrar sesión"
        onClick={onLogout}
      >
        <LogOut size={18} />
      </button>
    </div>
  );
}
export function LayoutSidebar({ user, groups, onLogout }: NavProps) {
  return (
    <aside className={s.rail}>
      <Link className={s.brand} to="/">
        <LayoutBrandLogo />
        <span>Villa Elisa</span>
      </Link>
      <nav aria-label="Principal">
        {groups.map((g) => (
          <section key={g.label}>
            <h2>{g.label}</h2>
            {g.items.map((item) => (
              <Destino key={item.to} item={item} />
            ))}
          </section>
        ))}
      </nav>
      <Cuenta user={user} onLogout={onLogout} />
    </aside>
  );
}
