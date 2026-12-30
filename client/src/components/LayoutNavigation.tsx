import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import type { User } from "../api/client";
import type { NavLayoutPreference } from "../lib/hooks/useNavLayoutPreference";
import { IcoLogout, IcoNavDock, IcoNavLayoutMenu, IcoNavSide, IcoNavTop } from "./LayoutIcons";
import type { NavGroupDef, SidebarTheme } from "./LayoutConstants";
import { mapNavMenuItems } from "./LayoutNavItems";
import styles from "./Layout.module.css";

interface NavGroupProps {
  group: NavGroupDef;
  theme: SidebarTheme;
  isExpanded: boolean;
  onToggle: () => void;
  onItemClick?: () => void;
}

export type TopMenuOverlay =
  | { kind: "group"; label: string }
  | { kind: "account" };

interface TopNavGroupProps {
  group: NavGroupDef;
  theme: SidebarTheme;
  isOpen: boolean;
  isActive: boolean;
  onToggle: (anchor: HTMLButtonElement) => void;
  onHoverOpen: (anchor: HTMLButtonElement) => void;
  onHoverLeave: () => void;
}

export function TopNavGroup({ group, theme, isOpen, isActive, onToggle, onHoverOpen, onHoverLeave }: TopNavGroupProps) {
  const btnRef = useRef<HTMLButtonElement>(null);
  const icon = group.iconsByTheme?.[theme] ?? group.icon;

  return (
    <div className={styles.topNavGroup} data-group={group.groupId}>
      <button
        ref={btnRef}
        type="button"
        className={`${styles.topNavGroupTrigger} ${isOpen || isActive ? styles.topNavGroupTriggerOpen : ""}`}
        onClick={() => {
          const el = btnRef.current;
          if (el) onToggle(el);
        }}
        onMouseEnter={() => {
          const el = btnRef.current;
          if (el) onHoverOpen(el);
        }}
        onMouseLeave={onHoverLeave}
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        <span className={styles.topNavGroupIconWrap}>{icon}</span>
        <span className={styles.topNavGroupLabel}>{group.label}</span>
      </button>
    </div>
  );
}

export type AnchoredMenuBox = {
  left: number;
  width: number;
  maxHeight: number;
  top?: number;
  bottom?: number;
};

export type MenuOverlayPlacement = "below" | "above";

type AnchorPanelStyle = CSSProperties & {
  "--top-nav-anchor-left": string;
  "--top-nav-anchor-width": string;
  "--top-nav-anchor-max-height": string;
  "--top-nav-anchor-top": string;
  "--top-nav-anchor-bottom": string;
};

interface TopNavAnchoredMenuPortalProps {
  menu: TopMenuOverlay | null;
  dropdownBox: AnchoredMenuBox;
  visibleGroups: NavGroupDef[];
  user: User | null;
  onClose: () => void;
  onLogout: () => void;
  onHoverEnter: () => void;
  onHoverLeave: () => void;
}

export function TopNavAnchoredMenuPortal({
  menu,
  dropdownBox,
  visibleGroups,
  user,
  onClose,
  onLogout,
  onHoverEnter,
  onHoverLeave,
}: TopNavAnchoredMenuPortalProps) {
  useEffect(() => {
    if (menu == null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menu, onClose]);

  if (menu == null) return null;

  const groupDef = menu.kind === "group" ? visibleGroups.find((g) => g.label === menu.label) : null;
  if (menu.kind === "group" && groupDef == null) return null;

  const panelStyle: AnchorPanelStyle = {
    "--top-nav-anchor-left": `${dropdownBox.left}px`,
    "--top-nav-anchor-width": `${dropdownBox.width}px`,
    "--top-nav-anchor-max-height": `${dropdownBox.maxHeight}px`,
    ...(dropdownBox.top != null ? { "--top-nav-anchor-top": `${dropdownBox.top}px` } : { "--top-nav-anchor-top": "auto" }),
    ...(dropdownBox.bottom != null
      ? { "--top-nav-anchor-bottom": `${dropdownBox.bottom}px` }
      : { "--top-nav-anchor-bottom": "auto" }),
  };

  return createPortal(
    <div
      className={styles.topNavAnchorPanel}
      style={panelStyle}
      role="menu"
      aria-label={menu.kind === "group" ? menu.label : "Cuenta y sesion"}
      onMouseEnter={onHoverEnter}
      onMouseLeave={onHoverLeave}
    >
      {menu.kind === "group" && groupDef ? (
        <div className={styles.topNavAnchorList}>
          {mapNavMenuItems(groupDef.items, "top", onClose)}
        </div>
      ) : (
        <div className={styles.topNavAnchorAccount}>
          {user ? (
            <div className={styles.topNavAccountHeader}>
              <span className={styles.topNavAccountAvatar} aria-hidden>
                {user.nombre.charAt(0).toUpperCase()}
              </span>
              <div className={styles.topNavAccountHeaderText}>
                <span className={styles.topNavAccountName}>{user.nombre}</span>
                <span className={styles.topNavAccountRol}>{user.rolNombre}</span>
              </div>
            </div>
          ) : null}
          <button type="button" className={styles.topNavAccountLogout} onClick={() => { onClose(); void onLogout(); }}>
            <IcoLogout />
            Salir
          </button>
        </div>
      )}
    </div>,
    document.body,
  );
}

const NAV_LAYOUT_OPTIONS: Array<{ value: NavLayoutPreference; label: string; icon: ReactNode }> = [
  { value: "side", label: "Menú al costado", icon: <IcoNavSide /> },
  { value: "top", label: "Menú arriba", icon: <IcoNavTop /> },
  { value: "dock", label: "Dock abajo", icon: <IcoNavDock /> },
];

interface NavLayoutMenuProps {
  mode: NavLayoutPreference;
  onChange: (mode: NavLayoutPreference) => void;
  /** Tras elegir opción (p. ej. cerrar drawer móvil) */
  afterSelect?: () => void;
}

export function NavLayoutMenu({ mode, onChange, afterSelect }: NavLayoutMenuProps) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDocDown = (e: MouseEvent) => {
      if (wrapRef.current?.contains(e.target as Node)) return;
      setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDocDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function pick(next: NavLayoutPreference) {
    onChange(next);
    setOpen(false);
    afterSelect?.();
  }

  return (
    <div ref={wrapRef} className={styles.navLayoutMenuWrapSidebar}>
      <button
        type="button"
        className={styles.themeSwitcherTrigger}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Tipo de navegación del menú principal"
        onClick={() => setOpen((o) => !o)}
      >
        <IcoNavLayoutMenu />
      </button>
      {open ? (
        <div
          className={styles.navLayoutMenuPopover}
          role="menu"
          aria-label="Ubicación del menú"
        >
          {NAV_LAYOUT_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              role="menuitem"
              className={`${styles.navLayoutMenuItem} ${mode === opt.value ? styles.navLayoutMenuItemActive : ""}`}
              onClick={() => pick(opt.value)}
            >
              <span className={styles.navLayoutMenuItemIcon} aria-hidden>
                {opt.icon}
              </span>
              <span className={styles.navLayoutMenuItemLabel}>{opt.label}</span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

interface DockNavGroupProps {
  group: NavGroupDef;
  theme: SidebarTheme;
  isOpen: boolean;
  isActive: boolean;
  onToggle: (anchor: HTMLButtonElement) => void;
  onHoverOpen: (anchor: HTMLButtonElement) => void;
  onHoverLeave: () => void;
}

export function DockNavGroup({ group, theme, isOpen, isActive, onToggle, onHoverOpen, onHoverLeave }: DockNavGroupProps) {
  const btnRef = useRef<HTMLButtonElement>(null);
  const icon = group.iconsByTheme?.[theme] ?? group.icon;

  return (
    <button
      ref={btnRef}
      type="button"
      className={`${styles.desktopDockPill} ${isOpen || isActive ? styles.desktopDockPillActive : ""}`}
      onClick={() => {
        const el = btnRef.current;
        if (el) onToggle(el);
      }}
      onMouseEnter={() => {
        const el = btnRef.current;
        if (el) onHoverOpen(el);
      }}
      onMouseLeave={onHoverLeave}
      aria-expanded={isOpen}
      aria-haspopup="true"
      aria-label={group.label}
    >
      <span className={styles.desktopDockPillIcon}>{icon}</span>
      <span className={styles.desktopDockPillLabel}>{group.label}</span>
    </button>
  );
}

export function NavGroup({ group, theme, isExpanded, onToggle, onItemClick }: NavGroupProps) {
  const icon = group.iconsByTheme?.[theme] ?? group.icon;

  return (
    <div className={styles.navGroup} data-group={group.groupId}>
      <button
        type="button"
        className={`${styles.navGroupTrigger} ${isExpanded ? styles.navGroupHeaderActive : ""}`}
        onClick={onToggle}
        aria-expanded={isExpanded}
        aria-haspopup="true"
      >
        <span className={styles.navGroupIconWrap}>{icon}</span>
        <span className={styles.navGroupLabel}>{group.label}</span>
        <span className={styles.navGroupChevron} aria-hidden>
          {isExpanded ? "v" : ">"}
        </span>
      </button>
      {isExpanded && (
        <div className={styles.navGroupItems} role="group" aria-label={group.label}>
          {mapNavMenuItems(group.items, "sidebar", onItemClick)}
        </div>
      )}
    </div>
  );
}