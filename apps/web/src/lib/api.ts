import { getToken, getRefreshToken, setTokens, clearTokens } from "./auth";

const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

type RequestBody = Record<string, unknown> | FormData;

async function request<T = unknown>(
  method: string,
  path: string,
  body?: RequestBody,
): Promise<T> {
  const headers: Record<string, string> = {};

  const token = getToken();
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  if (body && !(body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body
      ? body instanceof FormData
        ? body
        : JSON.stringify(body)
      : undefined,
  });

  // Attempt token refresh on 401
  if (res.status === 401) {
    const refreshed = await attemptRefresh();
    if (refreshed) {
      // Retry the original request with the new token
      const newToken = getToken();
      if (newToken) {
        headers["Authorization"] = `Bearer ${newToken}`;
      }
      const retryRes = await fetch(`${BASE_URL}${path}`, {
        method,
        headers,
        body: body
          ? body instanceof FormData
            ? body
            : JSON.stringify(body)
          : undefined,
      });
      if (!retryRes.ok) {
        throw new ApiError(retryRes.status, await retryRes.text());
      }
      return retryRes.json() as Promise<T>;
    }
  }

  if (!res.ok) {
    throw new ApiError(res.status, await res.text());
  }

  return res.json() as Promise<T>;
}

async function attemptRefresh(): Promise<boolean> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) {
    clearTokens();
    redirectToLogin();
    return false;
  }

  try {
    const res = await fetch(`${BASE_URL}/api/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });

    if (!res.ok) {
      clearTokens();
      redirectToLogin();
      return false;
    }

    const data = await res.json();
    setTokens(data.accessToken, data.refreshToken);
    return true;
  } catch {
    clearTokens();
    redirectToLogin();
    return false;
  }
}

function redirectToLogin(): void {
  if (typeof window !== "undefined") {
    window.location.href = "/login";
  }
}

export class ApiError extends Error {
  constructor(
    public status: number,
    public body: string,
  ) {
    super(`API error ${status}: ${body}`);
    this.name = "ApiError";
  }
}

export const apiClient = {
  get<T = unknown>(path: string): Promise<T> {
    return request<T>("GET", path);
  },
  post<T = unknown>(path: string, body?: RequestBody): Promise<T> {
    return request<T>("POST", path, body);
  },
  patch<T = unknown>(path: string, body?: RequestBody): Promise<T> {
    return request<T>("PATCH", path, body);
  },
  delete<T = unknown>(path: string): Promise<T> {
    return request<T>("DELETE", path);
  },
};
