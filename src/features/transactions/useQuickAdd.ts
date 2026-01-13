"use client";

import { useQuery } from "@tanstack/react-query";
import { useApiClient } from "@/lib/api/apiClient";
import type { CategoryType } from "@/features/categories/categories.types";
import type { TransactionsListResponse, TransactionListItem } from "./transactions.list.types";
import { addMonths, formatMonthYYYYMM } from "@/lib/date/month";

function uniqBy<T>(arr: T[], keyFn: (x: T) => string) {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const x of arr) {
    const k = keyFn(x);
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(x);
  }
  return out;
}

async function fetchFirstPage(
  apiJson: <T>(p: string, i?: RequestInit) => Promise<T>,
  params: { month: string; type: CategoryType; limit: number }
) {
  const sp = new URLSearchParams();
  sp.set("month", params.month);
  sp.set("type", params.type);
  sp.set("limit", String(params.limit));
  return await apiJson<TransactionsListResponse>(`/transactions?${sp.toString()}`);
}

export function useQuickAdd(type: CategoryType) {
  const { apiJson } = useApiClient();

  return useQuery({
    queryKey: ["quickAdd", type] as const,
    queryFn: async () => {
      const currentMonth = formatMonthYYYYMM(new Date());
      const prevMonth = addMonths(currentMonth, -1);

      // try current month first
      const a = await fetchFirstPage(apiJson, { month: currentMonth, type, limit: 30 });
      if (a.items.length > 0) return a;

      // fallback to previous month
      const b = await fetchFirstPage(apiJson, { month: prevMonth, type, limit: 30 });
      return b;
    },
  });
}

export function deriveRecentCategories(items: TransactionListItem[], max = 6) {
  const cats = items.map((t) => t.category);
  return uniqBy(cats, (c) => c.id).slice(0, max);
}

export function getLastTransaction(items: TransactionListItem[]) {
  return items[0] ?? null;
}
