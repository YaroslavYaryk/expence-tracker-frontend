// frontend/src/features/dashboard/dashboard.types.ts

export type DashboardCategoryDto = {
  categoryId: string;
  total: string; // base amount string
};

export type DashboardRecentDto = {
  id: string;
  type: "expense" | "income";

  // base amount (analytics/base currency)
  amount: string;
  currency: string;

  occurredAt: string;

  categoryId: string;
  categoryName: string;
  categoryIcon?: string | null;

  // NEW: original input + FX audit
  originalAmount: string;
  originalCurrency: string;
  fxRateToBase: number;
  fxDate: string;
};

export type DashboardSummaryResponse = {
  month: string;

  // NEW: base currency for all totals/base amounts in this response
  baseCurrency: string;

  incomeTotal: string;
  expenseTotal: string;
  balance: string;

  byCategory: DashboardCategoryDto[];
  recent: DashboardRecentDto[];
};
