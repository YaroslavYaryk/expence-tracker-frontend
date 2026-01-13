"use client";

import { useQuery } from "@tanstack/react-query";
import { useApiClient } from "@/lib/api/apiClient";
import { dashboardQueryKey, fetchDashboardSummary } from "./dashboard.api";

export function useDashboardSummary(month: string) {
  const { apiJson } = useApiClient();

  return useQuery({
    queryKey: dashboardQueryKey(month),
    queryFn: () => fetchDashboardSummary(apiJson, month),
  });
}
