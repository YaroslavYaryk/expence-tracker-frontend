"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { useApiClient } from "@/lib/api/apiClient";
import { fetchTransactionsPage, transactionsQueryKey } from "./transactions.list.api";

export function useTransactionsInfinite(params: {
  month: string;
  type?: "expense" | "income" | null;
  categoryId?: string | null;
  paymentMethod?: "cash" | "card" | "transfer" | "other" | null;
  q?: string | null;
}) {
  const { apiJson } = useApiClient();

  return useInfiniteQuery({
    queryKey: transactionsQueryKey({
      month: params.month,
      type: params.type ?? null,
      categoryId: params.categoryId ?? null,
      paymentMethod: params.paymentMethod ?? null,
      q: params.q ?? null,
    }),
    queryFn: ({ pageParam }) =>
      fetchTransactionsPage(apiJson, {
        month: params.month,
        type: params.type ?? null,
        categoryId: params.categoryId ?? null,
        paymentMethod: params.paymentMethod ?? null,
        q: params.q ?? null,
        cursor: (pageParam as string | null) ?? null,
        limit: 30,
      }),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
  });
}
