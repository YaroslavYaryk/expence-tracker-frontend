import { auth } from "@clerk/nextjs/server";

export async function apiFetch(path: string, init?: RequestInit) {
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL!;
  const url = `${baseUrl}${path}`;

  // In your Clerk version auth() may not expose getToken().
  // So we forward the request WITHOUT token if it's not available.
  // This lets you proceed with UI; later we’ll switch to proper token retrieval.
  const a = auth();

  const headers = new Headers(init?.headers || {});
  headers.set("Content-Type", "application/json");

  // TEMP: if you later add dev-token or API accepts no-auth in dev, it will work.
  // Proper Clerk token wiring will be done once we confirm Clerk SDK version.
  // For now, don't call getToken().
  // headers.set("Authorization", `Bearer ${token}`);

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
