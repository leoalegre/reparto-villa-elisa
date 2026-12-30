import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import type { NavItemDef } from "./LayoutConstants";
import styles from "./Layout.module.css";

export type NavMenuItemVariant = "sidebar" | "top" | "mobile";

function navItemKey(item: NavItemDef) {
  return `${item.to}__${item.label}`;
}

function isNavLinkActive(pathname: string, to: string, end?: boolean, isActionEntry?: boolean) {
  if (isActionEntry) return false;
  return pathname === to || (end !== true && pathname.startsWith(`${to}/`));
}

export type LayoutNavMenuItemProps = {
  item: NavItemDef;
  variant: NavMenuItemVariant;
  onAfterClick?: () => void;
};

export function isNavItemActive(pathname: string, item: NavItemDef): boolean {
  if (item.children?.length) return item.children.some((child) => isNavItemActive(pathname, child));
  return isNavLinkActive(pathname, item.to, item.end, item.state != null);
}

function NavSubmenu({ item, variant, onAfterClick }: LayoutNavMenuItemProps) {
  const location = useLocation();
  const children = item.children ?? [];
  const childActive = children.some((child) => isNavItemActive(location.pathname, child));
  const [open, setOpen] = useState(childActive);

  useEffect(() => {
    if (childActive) setOpen(true);
  }, [childActive]);

  const inactiveClass = variant === "sidebar" ? styles.navGroupItem : styles.topNavAnchorLink;
  const activeClass = variant === "sidebar" ? styles.navGroupItemActive : styles.topNavAnchorLinkActive;

  return (
    <div className={styles.navSubmenu}>
      <button
        type="button"
        className={`${childActive ? activeClass : inactiveClass} ${styles.navSubmenuTrigger}`}
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        {item.label}
      </button>
      {open ? (
        <div className={styles.navSubmenuItems}>
          {children.map((child) => (
            <LayoutNavMenuItem
              key={navItemKey(child)}
              item={child}
              variant={variant}
              onAfterClick={onAfterClick}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function LayoutNavMenuItem({ item, variant, onAfterClick }: LayoutNavMenuItemProps) {
  const location = useLocation();

  if (item.children?.length) {
    return <NavSubmenu item={item} variant={variant} onAfterClick={onAfterClick} />;
  }

  const inactiveClass =
    variant === "sidebar" ? styles.navGroupItem : styles.topNavAnchorLink;
  const activeClass =
    variant === "sidebar" ? styles.navGroupItemActive : styles.topNavAnchorLinkActive;

  const isActionEntry = item.state != null;
  const isActive = isNavLinkActive(location.pathname, item.to, item.end, isActionEntry);

  return (
    <NavLink
      to={item.to}
      state={item.state}
      end={item.end ?? false}
      className={isActive ? activeClass : inactiveClass}
      onClick={onAfterClick}
      role={variant === "top" || variant === "mobile" ? "menuitem" : undefined}
    >
      {item.label}
    </NavLink>
  );
}

export function mapNavMenuItems(
  items: NavItemDef[],
  variant: NavMenuItemVariant,
  onAfterClick?: () => void,
) {
  return items.map((item) => (
    <LayoutNavMenuItem key={navItemKey(item)} item={item} variant={variant} onAfterClick={onAfterClick} />
  ));
}
