import type { TransactionsListResponse } from "./transactions.list.types";

export function transactionsQueryKey(params: {
  month: string;
  type?: string | null;
  categoryId?: string | null;
  paymentMethod?: string | null;
  q?: string | null;
}) {
  return ["transactions", params] as const;
}

export function buildTransactionsUrl(params: {
  month: string;
  type?: string | null;
  categoryId?: string | null;
  paymentMethod?: string | null;
  q?: string | null;
  limit?: number;
  cursor?: string | null;
}) {
  const sp = new URLSearchParams();
  sp.set("month", params.month);

  if (params.type) sp.set("type", params.type);
  if (params.categoryId) sp.set("categoryId", params.categoryId);
  if (params.paymentMethod) sp.set("paymentMethod", params.paymentMethod);
  if (params.q) sp.set("q", params.q);

  if (params.limit) sp.set("limit", String(params.limit));
  if (params.cursor) sp.set("cursor", params.cursor);

  return `/transactions?${sp.toString()}`;
}

export async function fetchTransactionsPage(
  apiJson: <T>(p: string, i?: RequestInit) => Promise<T>,
  params: {
    month: string;
    type?: string | null;
    categoryId?: string | null;
    paymentMethod?: string | null;
    q?: string | null;
    cursor?: string | null;
    limit?: number;
  }
) {
  const url = buildTransactionsUrl({
    month: params.month,
    type: params.type ?? null,
    categoryId: params.categoryId ?? null,
    paymentMethod: params.paymentMethod ?? null,
    q: params.q ?? null,
    limit: params.limit ?? 30,
    cursor: params.cursor ?? null,
  });

  return await apiJson<TransactionsListResponse>(url);
}
