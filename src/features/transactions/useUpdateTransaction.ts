"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useApiClient } from "@/lib/api/apiClient";
import type { UpdateTransactionPayload } from "./transactions.types";

export function useUpdateTransaction(id: string) {
  const qc = useQueryClient();
  const { apiJson } = useApiClient();

  return useMutation({
    mutationFn: async (payload: UpdateTransactionPayload) => {
      return apiJson<{ ok: true }>(`/transactions/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["transactions"] });
      await qc.invalidateQueries({ queryKey: ["dashboard"] });
      await qc.invalidateQueries({ queryKey: ["stats"] });
      await qc.invalidateQueries({ queryKey: ["transaction", id] });
    },
  });
}
