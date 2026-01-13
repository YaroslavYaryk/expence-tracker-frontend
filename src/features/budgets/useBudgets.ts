"use client";

import { useQuery } from "@tanstack/react-query";
import { useApiClient } from "@/lib/api/apiClient";
import type { BudgetsResponse } from "./budgets.types";

export function useBudgets(month: string) {
  const { apiJson } = useApiClient();

  return useQuery({
    queryKey: ["budgets", month] as const,
    queryFn: () =>
      apiJson<BudgetsResponse>(`/budgets?month=${encodeURIComponent(month)}`),
  });
}
