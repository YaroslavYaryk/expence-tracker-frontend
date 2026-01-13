import type { DashboardSummaryResponse } from "./dashboard.types";

export function dashboardQueryKey(month: string) {
  return ["dashboard", "summary", month] as const;
}

export function dashboardSummaryUrl(month: string) {
  const sp = new URLSearchParams();
  sp.set("month", month);
  return `/dashboard/summary?${sp.toString()}`;
}

export async function fetchDashboardSummary(
  apiJson: <T>(p: string, i?: RequestInit) => Promise<T>,
  month: string
) {
  return await apiJson<DashboardSummaryResponse>(dashboardSummaryUrl(month));
}
