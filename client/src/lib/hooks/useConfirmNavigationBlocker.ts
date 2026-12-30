import { useCallback, useEffect, useRef } from "react";
import { useBlocker } from "react-router-dom";
import { useConfirm } from "../../components/ConfirmDialog";
import {
  CONFIRM_CANCELAR_LABEL,
  CONFIRM_CANCELAR_MENSAJE,
  CONFIRM_CANCELAR_TITULO,
} from "../../utils/constantes";

type UseConfirmNavigationBlockerOptions = {
  enabled?: boolean;
};

/**
 * Intercepta navegación SPA y muestra el cartel estándar de cancelar.
 * Llamar allowNextNavigation() antes de navigate intencional (guardar, eliminar, etc.).
 */
export function useConfirmNavigationBlocker(options: UseConfirmNavigationBlockerOptions = {}) {
  const { enabled = true } = options;
  const confirm = useConfirm();
  const skipNavigationConfirmRef = useRef(false);
  const confirmingRef = useRef(false);

  const allowNextNavigation = useCallback(() => {
    skipNavigationConfirmRef.current = true;
  }, []);

  const blocker = useBlocker(({ currentLocation, nextLocation }) => {
    if (!enabled) return false;
    if (skipNavigationConfirmRef.current) return false;
    return currentLocation.pathname !== nextLocation.pathname;
  });

  useEffect(() => {
    if (!enabled) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      if (skipNavigationConfirmRef.current) return;
      event.preventDefault();
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [enabled]);

  useEffect(() => {
    if (blocker.state !== "blocked") {
      confirmingRef.current = false;
      return;
    }
    if (confirmingRef.current) return;

    confirmingRef.current = true;
    void confirm({
      variant: "warning",
      title: CONFIRM_CANCELAR_TITULO,
      message: CONFIRM_CANCELAR_MENSAJE,
      confirmLabel: CONFIRM_CANCELAR_LABEL,
    })
      .then((ok) => {
        if (ok) {
          skipNavigationConfirmRef.current = true;
          blocker.proceed?.();
        } else {
          blocker.reset?.();
        }
      })
      .catch(() => {
        blocker.reset?.();
      })
      .finally(() => {
        confirmingRef.current = false;
      });
  }, [blocker.state, blocker.proceed, blocker.reset, confirm]);

  return { allowNextNavigation };
}
