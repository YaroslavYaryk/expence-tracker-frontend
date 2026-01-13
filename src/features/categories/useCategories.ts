"use client";

import {useQuery} from "@tanstack/react-query";
import {useApiClient} from "@/lib/api/apiClient";
import type {CategoryType} from "./categories.types";
import {categoriesQueryKey, fetchCategories} from "./categories.api";

export function useCategories(type: CategoryType, includeArchived: boolean) {
  const {apiJson} = useApiClient();

  return useQuery({
    queryKey: ["categories", type, includeArchived] as const,
    queryFn: () => fetchCategories(apiJson, type, includeArchived),
  });
}
