import { useCallback, useState } from "react";

const STORAGE_KEY = import.meta.env.VITE_APP_NAME+".navLayout";

export type NavLayoutPreference = "side" | "top" | "dock";

function readStored(): NavLayoutPreference {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    if (v === "top" || v === "side" || v === "dock") return v;
  } catch {
    /* ignore */
  }
  return "side";
}

/** Preferencia de menú principal en escritorio: lateral, barra superior o dock compacto inferior. */
export function useNavLayoutPreference() {
  const [mode, setMode] = useState<NavLayoutPreference>(readStored);

  const setAndPersist = useCallback((next: NavLayoutPreference) => {
    setMode(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* ignore */
    }
  }, []);

  return [mode, setAndPersist] as const;
}
