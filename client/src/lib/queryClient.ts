import { QueryClient } from "@tanstack/react-query";

export const REALTIME_STALE_TIME_MS = 0;
export const REALTIME_GC_TIME_MS = 60 * 1000;
export const CATALOG_STALE_TIME_MS = 5 * 60 * 1000;
export const CATALOG_GC_TIME_MS = 30 * 60 * 1000;

export const realtimeQueryOptions = {
  staleTime: REALTIME_STALE_TIME_MS,
  gcTime: REALTIME_GC_TIME_MS,
  refetchOnWindowFocus: true,
  refetchOnMount: "always",
} as const;

export const catalogQueryOptions = {
  staleTime: CATALOG_STALE_TIME_MS,
  gcTime: CATALOG_GC_TIME_MS,
  refetchOnWindowFocus: false,
} as const;

export function createAppQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        ...realtimeQueryOptions,
        retry: (failureCount, error) => {
          if (error && typeof error === "object" && "status" in error) {
            const status = (error as { status: number }).status;
            if (status === 401 || status === 403) return false;
          }
          return failureCount < 2;
        },
      },
    },
  });
}
