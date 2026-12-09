import type { TokenResponse } from "@/types/api";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

export class ApiError extends Error {
  status: number;
  detail: string;

  constructor(status: number, detail: string) {
    super(detail);
    this.name = "ApiError";
    this.status = status;
    this.detail = detail;
  }
}

// In-memory access token store (never persisted to localStorage)
let inMemoryAccessToken: string | null = null;
let onSessionRefreshedCallback: ((data: TokenResponse) => void) | null = null;
let onSessionExpiredCallback: (() => void) | null = null;

// Single-flight lock so concurrent 401 responses share one /auth/refresh call
let activeRefreshPromise: Promise<string | null> | null = null;

export function setInMemoryAccessToken(token: string | null) {
  inMemoryAccessToken = token;
}

export function getInMemoryAccessToken(): string | null {
  return inMemoryAccessToken;
}

export function registerAuthListeners(listeners: {
  onRefreshed: (data: TokenResponse) => void;
  onExpired: () => void;
}) {
  onSessionRefreshedCallback = listeners.onRefreshed;
  onSessionExpiredCallback = listeners.onExpired;
}

async function parseErrorDetail(response: Response): Promise<string> {
  if (response.status === 429) {
    return "Too many attempts. Please wait a few minutes before trying again.";
  }

  try {
    const data = await response.json();
    if (typeof data?.detail === "string") {
      return data.detail;
    }
    if (Array.isArray(data?.detail) && data.detail.length > 0) {
      return data.detail
        .map((err: { msg?: string }) => err.msg || "Invalid input.")
        .join(" ");
    }
    if (typeof data?.message === "string") {
      return data.message;
    }
  } catch {
    // Fallback if body is not valid JSON
  }

  return `Request failed with status ${response.status}.`;
}

export async function refreshAccessToken(): Promise<string | null> {
  if (activeRefreshPromise) {
    return activeRefreshPromise;
  }

  activeRefreshPromise = (async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: "POST",
        credentials: "include",
        headers: {
          Accept: "application/json",
        },
      });

      if (!response.ok) {
        inMemoryAccessToken = null;
        onSessionExpiredCallback?.();
        return null;
      }

      const data: TokenResponse = await response.json();
      inMemoryAccessToken = data.access_token;
      onSessionRefreshedCallback?.(data);
      return data.access_token;
    } catch {
      inMemoryAccessToken = null;
      return null;
    } finally {
      activeRefreshPromise = null;
    }
  })();

  return activeRefreshPromise;
}

export interface ApiFetchOptions extends RequestInit {
  skipAuth?: boolean;
  _isRetry?: boolean;
}

export async function apiFetch<T>(
  endpoint: string,
  options: ApiFetchOptions = {}
): Promise<T> {
  const { skipAuth = false, _isRetry = false, headers, ...restOptions } = options;

  const normalizedPath = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  const url = `${API_BASE_URL}${normalizedPath}`;

  const requestHeaders = new Headers(headers);
  if (!requestHeaders.has("Accept")) {
    requestHeaders.set("Accept", "application/json");
  }
  if (
    restOptions.body &&
    !(restOptions.body instanceof FormData) &&
    !requestHeaders.has("Content-Type")
  ) {
    requestHeaders.set("Content-Type", "application/json");
  }

  if (!skipAuth && inMemoryAccessToken) {
    requestHeaders.set("Authorization", `Bearer ${inMemoryAccessToken}`);
  }

  const response = await fetch(url, {
    ...restOptions,
    headers: requestHeaders,
    credentials: "include",
  });

  // Intercept 401 once for authenticated endpoints and attempt silent cookie rotation
  if (
    response.status === 401 &&
    !skipAuth &&
    !_isRetry &&
    normalizedPath !== "/auth/login" &&
    normalizedPath !== "/auth/refresh"
  ) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      return apiFetch<T>(endpoint, {
        ...options,
        _isRetry: true,
      });
    }
  }

  if (!response.ok) {
    const detail = await parseErrorDetail(response);
    throw new ApiError(response.status, detail);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}