"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useApiClient } from "@/lib/api/apiClient";
import { categoriesQueryKey, updateCategory } from "./categories.api";
import type { CategoryType } from "./categories.types";

export function useToggleCategoryArchive(type: CategoryType) {
  const { apiJson } = useApiClient();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: (args: { id: string; isArchived: boolean }) =>
      updateCategory(apiJson, args.id, { isArchived: args.isArchived }),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['categories'] });
    },
  });
}
