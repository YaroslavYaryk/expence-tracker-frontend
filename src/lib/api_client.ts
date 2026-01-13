"use client";

import { useAuth } from "@clerk/nextjs";

export function useApiClient() {
  const { getToken } = useAuth();

  async function apiFetch(path: string, init?: RequestInit) {
    const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL!;
    const url = `${baseUrl}${path}`;

    const token = await getToken(); // <-- ось тут береться токен
    if (!token) {
      throw new Error("No Clerk token available. User is not authenticated.");
    }

    const headers = new Headers(init?.headers || {});
    if (!headers.has("Content-Type")) headers.set("Content-Type", "application/json");
    headers.set("Authorization", `Bearer ${token}`);

    const res = await fetch(url, {
      ...init,
      headers,
      cache: "no-store",
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`API ${res.status}: ${text}`);
    }

    return res;
  }

  return { apiFetch };
}
