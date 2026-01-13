"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useApiClient } from "@/lib/api/apiClient";
import { categoriesQueryKey, createCategory, type CreateCategoryRequest } from "./categories.api";

export function useCreateCategory(type: "expense" | "income") {
  const { apiJson } = useApiClient();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: (payload: Omit<CreateCategoryRequest, "type">) =>
      createCategory(apiJson, { ...payload, type }),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: categoriesQueryKey(type) });
    },
  });
}
