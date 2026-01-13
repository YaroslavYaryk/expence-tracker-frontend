import { TransactionCreateRequest, TransactionCreateResponse } from "./transactions.types";

export async function createTransaction(
  apiJson: <T>(p: string, i?: RequestInit) => Promise<T>,
  payload: TransactionCreateRequest
) {
  return await apiJson<TransactionCreateResponse>("/transactions", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
