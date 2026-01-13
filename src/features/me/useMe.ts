"use client";

import {useQuery} from "@tanstack/react-query";
import {useApiClient} from "@/lib/api/apiClient";
import type {MeResponse} from "./me.types";

export function useMe() {
  const {apiJson} = useApiClient();

  return useQuery({
    queryKey: ["me"] as const,
    queryFn: async () => {
      const data: any = await apiJson<any>("/me");
      return {
        ...data,
        baseCurrency: (data.baseCurrency ?? data.base_currency ?? "UAH"),
        displayCurrency: (data.displayCurrency ?? data.display_currency ?? data.currency ?? "CZK"),
      } as MeResponse;
    },
    staleTime: 1000 * 60 * 5,
  });
}
