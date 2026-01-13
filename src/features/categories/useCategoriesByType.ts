"use client";

import { useQuery } from "@tanstack/react-query";
import { useApiClient } from "@/lib/api/apiClient";
import type { CategoryType, CategoriesResponse } from "./categories.types";

export function useCategoriesByType(params: {
  type: CategoryType; // "expense" | "income"
  includeArchived?: boolean;
}) {
  const { apiJson } = useApiClient();
  const includeArchived = params.includeArchived ?? false;

  return useQuery({
    queryKey: ["categories", params.type, includeArchived] as const,
    queryFn: () =>
      apiJson<CategoriesResponse>(
        `/categories?type=${encodeURIComponent(params.type)}&includeArchived=${includeArchived ? "true" : "false"}`
      ),
  });
}
