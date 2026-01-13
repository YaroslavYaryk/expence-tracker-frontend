"use client";

import { useQuery } from "@tanstack/react-query";
import { useApiClient } from "@/lib/api/apiClient";
import type { TransactionDto } from "./transactions.types";

export function useTransaction(id: string) {
  const { apiJson } = useApiClient();

  return useQuery({
    queryKey: ["transaction", id] as const,
    enabled: !!id,
    queryFn: () => apiJson<TransactionDto>(`/transactions/${encodeURIComponent(id)}`),
  });
}
