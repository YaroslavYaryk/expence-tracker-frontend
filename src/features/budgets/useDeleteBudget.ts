"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useApiClient } from "@/lib/api/apiClient";

export function useDeleteBudget(monthForInvalidation: string) {
  const qc = useQueryClient();
  const { apiJson } = useApiClient();

  return useMutation({
    mutationFn: async (id: string) => {
      return apiJson<{ ok: true }>(`/budgets/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["budgets", monthForInvalidation] });
      await qc.invalidateQueries({ queryKey: ["dashboard"] });
      await qc.invalidateQueries({ queryKey: ["stats"] });
    },
  });
}
