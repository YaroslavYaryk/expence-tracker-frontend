"use client";

import { useQuery } from "@tanstack/react-query";
import { useApiClient } from "@/lib/api/apiClient";
import type { StatsTimeseriesResponse } from "./stats.types";

export function useTimeseries(params: {
  from: string; // YYYY-MM-DD
  to: string;   // YYYY-MM-DD
  granularity: "day" | "week" | "month";
}) {
  const { apiJson } = useApiClient();

  return useQuery({
    queryKey: ["stats", "timeseries", params],
    queryFn: () =>
      apiJson<StatsTimeseriesResponse>(
        `/stats/timeseries?from=${encodeURIComponent(params.from)}&to=${encodeURIComponent(
          params.to
        )}&granularity=${params.granularity}`
      ),
  });
}
