import { useCallback, useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { setUnauthorizedHandler, type User } from "../../api/client";
import { useAuth } from "./useAuth";

const ME_RETRY_DELAY_MS = 1200;

function parseUser(res: { user?: User } | null): User | null {
  const user = res?.user;
  return user ? { ...user, codigosPermiso: user.codigosPermiso ?? [] } : null;
}

export function useProtectedSession() {
  const auth = useAuth();
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);

  const refreshSession = useCallback(async () => {
    const res = await auth.me();
    const nextUser = parseUser(res);
    if (!nextUser) {
      setUser(null);
      return;
    }
    setUser(nextUser);
    await queryClient.invalidateQueries();
  }, [auth, queryClient]);

  useEffect(() => {
    let cancelled = false;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;

    (async () => {
      try {
        const res = await auth.me();
        if (!cancelled) setUser(parseUser(res));
      } catch {
        await new Promise<void>((resolve) => {
          retryTimer = setTimeout(resolve, ME_RETRY_DELAY_MS);
        });
        if (cancelled) return;
        try {
          const res = await auth.me();
          if (!cancelled) setUser(parseUser(res));
        } catch {
          if (!cancelled) setUser(null);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
      if (retryTimer != null) clearTimeout(retryTimer);
    };
  }, [auth]);

  useEffect(() => {
    setUnauthorizedHandler(() => {queryClient.clear();setUser(null)});
    return () => setUnauthorizedHandler(null);
  }, []);

  return { loading, user, refreshSession };
}