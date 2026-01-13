"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useApiClient } from "@/lib/api/apiClient";

export type CreateBudgetPayload = {
  month: string; // YYYY-MM
  categoryId: string;
  limit: string; // "1234.00" in input currency
  currency: string; // input currency (e.g. "USD"), backend converts to base
};

export function useCreateBudget(monthForInvalidation: string) {
  const qc = useQueryClient();
  const { apiJson } = useApiClient();

  return useMutation({
    mutationFn: async (payload: CreateBudgetPayload) => {
      return apiJson<{ id: string }>(`/budgets`, {
        method: "POST",
        body: JSON.stringify(payload),
      });
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["budgets", monthForInvalidation] });
      await qc.invalidateQueries({ queryKey: ["dashboard"] });
      await qc.invalidateQueries({ queryKey: ["stats"] });
    },
  });
}
