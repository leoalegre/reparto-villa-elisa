import { useState } from "react";
import { useLocation } from "react-router-dom";
import { Settings, UserRound } from "lucide-react";
import { Destino, Cuenta, type NavProps } from "./LayoutSidebar";
import { Modal } from "./Modal";
import s from "./PostalLayout.module.css";
export function LayoutResponsiveNav({ user, groups, onLogout }: NavProps) {
  const [sheet, setSheet] = useState<"Sistema" | "Cuenta" | null>(null);
  const { pathname } = useLocation();
  const close = () => setSheet(null);
  return (
    <>
      <nav className={s.dock} aria-label="Navegación móvil">
        {groups[0].items.map((item) => (
          <Destino key={item.to} item={item} />
        ))}
        {groups[1] && (
          <button
            aria-pressed={pathname.startsWith("/sistema")}
            onClick={() => setSheet("Sistema")}
          >
            <Settings size={19} />
            Sistema
          </button>
        )}
        <button onClick={() => setSheet("Cuenta")}>
          <UserRound size={19} />
          Cuenta
        </button>
      </nav>
      {sheet && (
        <Modal open title={sheet} onClose={close} compact mobileCentered>
          {sheet === "Sistema" ? (
            groups[1]?.items.map((item) => (
              <Destino key={item.to} item={item} close={close} />
            ))
          ) : (
            <Cuenta
              user={user}
              onLogout={async () => {
                close();
                await onLogout();
              }}
            />
          )}
        </Modal>
      )}
    </>
  );
}
