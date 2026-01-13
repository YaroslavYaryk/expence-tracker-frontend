import type { BudgetsResponse, BudgetCreateRequest, BudgetCreateResponse, BudgetUpdateRequest } from "./budgets.types";

export function budgetsQueryKey(month: string) {
  return ["budgets", month] as const;
}

export function budgetsUrl(month: string) {
  const sp = new URLSearchParams();
  sp.set("month", month);
  return `/budgets?${sp.toString()}`;
}

export async function fetchBudgets(
  apiJson: <T>(p: string, i?: RequestInit) => Promise<T>,
  month: string
) {
  return await apiJson<BudgetsResponse>(budgetsUrl(month));
}

export async function createBudget(
  apiJson: <T>(p: string, i?: RequestInit) => Promise<T>,
  payload: BudgetCreateRequest
) {
  return await apiJson<BudgetCreateResponse>("/budgets", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateBudget(
  apiJson: <T>(p: string, i?: RequestInit) => Promise<T>,
  id: string,
  payload: BudgetUpdateRequest
) {
  return await apiJson<{ ok: true }>(`/budgets/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export async function deleteBudget(
  apiJson: <T>(p: string, i?: RequestInit) => Promise<T>,
  id: string
) {
  return await apiJson<{ ok: true }>(`/budgets/${id}`, { method: "DELETE" });
}
