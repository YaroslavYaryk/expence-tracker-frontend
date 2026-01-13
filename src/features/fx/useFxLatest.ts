"use client";

import { useQuery } from "@tanstack/react-query";
import { useApiClient } from "@/lib/api/apiClient";
import type { FxRateResponse } from "./fx.types";

export function useFxLatest(params: { base: string; quote: string }) {
  const { apiJson } = useApiClient();

  const base = (params.base || "").toUpperCase();
  const quote = (params.quote || "").toUpperCase();

  return useQuery({
    queryKey: ["fx", "latest", base, quote] as const,
    enabled: !!base && !!quote && base !== quote,
    queryFn: () =>
      apiJson<FxRateResponse>(
        `/fx/latest?base=${encodeURIComponent(base)}&quote=${encodeURIComponent(quote)}`
      ),
    staleTime: 1000 * 60 * 10, // 10 хв
    gcTime: 1000 * 60 * 60,    // 1 год
  });
}
