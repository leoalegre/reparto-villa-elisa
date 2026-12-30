const basePath = (import.meta.env.BASE_URL || "/").replace(/\/$/, "") || "";

export const API_BASE = basePath + "/api";
export const SISTEMA = "/sistema";

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly data?: unknown,
    public readonly url?: string,
    public readonly method?: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

let onUnauthorized: (() => void) | null = null;

export function setUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorized = handler;
}

const REQUEST_TIMEOUT_MS = 30_000;

function isApiErrorBody(d: unknown): d is { error: string } {
  return (
    typeof d === "object" &&
    d !== null &&
    typeof (d as { error?: unknown }).error === "string"
  );
}

export async function request<T>(
  path: string,
  options: RequestInit = {},
  responseType: "json" | "blob" = "json",
): Promise<T> {
  const body = options.body;
  const isFormData = body instanceof FormData;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  const parentSignal = options.signal;
  if (parentSignal) {
    parentSignal.addEventListener("abort", () => {
      clearTimeout(timeoutId);
      controller.abort();
    });
  }

  try {
    const url = `${API_BASE}${path}`;
    const res = await fetch(url, {
      ...options,
      signal: controller.signal,
      credentials: "include",
      cache: "no-store",
      headers: {
        "X-Requested-With": "XMLHttpRequest",
        ...(isFormData ? {} : { "Content-Type": "application/json" }),
        ...options.headers,
      },
    });
    if (res.ok && responseType === "blob") {
      if (!res.headers.get("content-type")?.startsWith("application/pdf"))
        throw new ApiError("No se recibió el PDF.", res.status);
      return (await res.blob()) as T;
    }
    const data =
      res.status === 204
        ? null
        : await res.json().catch((e) => {
            console.warn("Response not JSON:", e);
            return {};
          });
    if (!res.ok) {
      const message = isApiErrorBody(data)
        ? data.error
        : "Error en la solicitud";
      if (res.status === 401 && onUnauthorized) {
        onUnauthorized();
      }
      throw new ApiError(
        message,
        res.status,
        data,
        url,
        options.method ?? "GET",
      );
    }
    return data as T;
  } catch (e) {
    if (e instanceof Error && e.name === "AbortError") {
      throw new ApiError(
        "Tiempo de espera agotado. Intentá de nuevo.",
        0,
        undefined,
      );
    }
    throw e;
  } finally {
    clearTimeout(timeoutId);
  }
}
export function cancellableRequest<T>(
  path: string,
  options: RequestInit = {},
): [Promise<T>, () => void] {
  const controller = new AbortController();
  const promise = request<T>(path, { ...options, signal: controller.signal });
  return [promise, () => controller.abort()];
}
