"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useApiClient } from "@/lib/api/apiClient";

export type UpdateBudgetPayload = {
  id: string;
  limit: string; // "1234.00" in input currency
  currency: string; // input currency
};

export function useUpdateBudget(monthForInvalidation: string) {
  const qc = useQueryClient();
  const { apiJson } = useApiClient();

  return useMutation({
    mutationFn: async (payload: UpdateBudgetPayload) => {
      const { id, ...rest } = payload;
      return apiJson<{ ok: true }>(`/budgets/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: JSON.stringify(rest),
      });
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["budgets", monthForInvalidation] });
      await qc.invalidateQueries({ queryKey: ["dashboard"] });
      await qc.invalidateQueries({ queryKey: ["stats"] });
    },
  });
}
