import type { TransactionListItem } from "./transactions.list.types";

export function transactionQueryKey(id: string) {
  return ["transaction", id] as const;
}

export async function fetchTransactionById(
  apiJson: <T>(p: string, i?: RequestInit) => Promise<T>,
  id: string
) {
  return await apiJson<TransactionListItem>(`/transactions/${id}`);
}
