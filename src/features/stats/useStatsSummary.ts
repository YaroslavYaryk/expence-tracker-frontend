"use client";

import { useQuery } from "@tanstack/react-query";
import { useApiClient } from "@/lib/api/apiClient";
import type { StatsSummaryResponse } from "./stats.summary.types";

export function useStatsSummary(params: { from: string; to: string }) {
  const { apiJson } = useApiClient();

  return useQuery({
    queryKey: ["stats", "summary", params],
    queryFn: () =>
      apiJson<StatsSummaryResponse>(
        `/stats/summary?from=${encodeURIComponent(params.from)}&to=${encodeURIComponent(params.to)}`
      ),
  });
}
