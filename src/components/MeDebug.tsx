"use client";

import { useEffect, useRef, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { useApiClient } from "@/lib/api_client";

export function MeDebug() {
  const { isLoaded, isSignedIn } = useAuth();
  const { apiFetch } = useApiClient();

  const didFetchRef = useRef(false);

  const [data, setData] = useState<any>(null);
  const [err, setErr] = useState<string | null>(null);


  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;
    if (didFetchRef.current) return;

    didFetchRef.current = true;

    (async () => {
      try {
        const res = await apiFetch("/me");
        setData(await res.json());
      } catch (e: any) {
        setErr(e?.message || String(e));
      }
    })();
  }, [isLoaded, isSignedIn]); // ВАЖЛИВО: не додаємо apiFetch

  if (!isLoaded) return <div>Loading auth…</div>;
  if (!isSignedIn) return <div>Not signed in.</div>;

  if (err) return <pre style={{ background: "#fee", padding: 12 }}>{err}</pre>;
  if (!data) return <div>Loading /me…</div>;

  return <pre style={{ background: "#f3f3f3", color:'red', padding: 12 }}>{JSON.stringify(data, null, 2)}</pre>;
}
