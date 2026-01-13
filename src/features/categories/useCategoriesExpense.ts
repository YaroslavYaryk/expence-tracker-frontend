"use client";

import { useQuery } from "@tanstack/react-query";
import { useApiClient } from "@/lib/api/apiClient";
import { categoriesExpenseQueryKey, fetchExpenseCategories } from "./categories.api";

export function useCategoriesExpense() {
  const { apiJson } = useApiClient();

  return useQuery({
    queryKey: categoriesExpenseQueryKey(),
    queryFn: () => fetchExpenseCategories(apiJson),
  });
}
