"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useApiClient } from "@/lib/api/apiClient";
import type { CreateTransactionPayload } from "./transactions.types";

export function useCreateTransaction() {
  const qc = useQueryClient();
  const { apiJson } = useApiClient();

  return useMutation({
    mutationFn: async (payload: CreateTransactionPayload) => {
      return apiJson<{ id: string }>(`/transactions`, {
        method: "POST",
        body: JSON.stringify(payload),
      });
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["transactions"] });
      await qc.invalidateQueries({ queryKey: ["dashboard"] });
      await qc.invalidateQueries({ queryKey: ["stats"] });
    },
  });
}
