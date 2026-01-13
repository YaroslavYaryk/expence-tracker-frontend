"use client";

import { useAuth } from "@clerk/nextjs";

type ApiError = Error & { status?: number; bodyText?: string };

export function useApiClient() {
  const { getToken } = useAuth();
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000";

  async function apiFetch(path: string, init?: RequestInit): Promise<Response> {
    const token = await getToken();
    if (!token) {
      const err: ApiError = new Error("User is not authenticated");
      err.status = 401;
      throw err;
    }

    const headers = new Headers(init?.headers || {});
    if (!headers.has("Content-Type")) headers.set("Content-Type", "application/json");
    headers.set("Authorization", `Bearer ${token}`);

    const res = await fetch(`${baseUrl}${path}`, {
      ...init,
      headers,
      cache: "no-store",
    });

    if (!res.ok) {
      const text = await res.text();
      const err: ApiError = new Error(`API ${res.status}`);
      err.status = res.status;
      err.bodyText = text;
      throw err;
    }

    return res;
  }

  async function apiJson<T>(path: string, init?: RequestInit): Promise<T> {
    const res = await apiFetch(path, init);
    return (await res.json()) as T;
  }

  return { apiFetch, apiJson };
}
