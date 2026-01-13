"use client";

import { useQuery } from "@tanstack/react-query";
import { useApiClient } from "@/lib/api/apiClient";
import type { FxRateResponse } from "./fx.types";

export function useFxRate(params: { base: string; quote: string; asOf: string }) {
  const { apiJson } = useApiClient();

  const base = (params.base || "").toUpperCase();
  const quote = (params.quote || "").toUpperCase();
  const asOf = params.asOf;

  return useQuery({
    queryKey: ["fx", "rate", base, quote, asOf] as const,
    enabled: !!base && !!quote && !!asOf && base !== quote,
    queryFn: () =>
      apiJson<FxRateResponse>(
        `/fx/rate?base=${encodeURIComponent(base)}&quote=${encodeURIComponent(quote)}&asOf=${encodeURIComponent(asOf)}`
      ),
    staleTime: 1000 * 60 * 60, // 1 год
    gcTime: 1000 * 60 * 60 * 24, // 24 год
  });
}
