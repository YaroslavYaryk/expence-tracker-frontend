export type BudgetStatus = "on_track" | "warning" | "over";

export type BudgetItemDto = {
  id: string;

  month: string; // YYYY-MM
  categoryId: string;

  categoryName: string;
  categoryIcon?: string | null;

  // base values (from backend), strings like "1234.00"
  limit: string;
  spent: string;
  remaining: string;

  // base currency for those values
  currency: string;

  status: BudgetStatus;

  // optional: if you later return originals (recommended)
  originalLimit?: string;
  originalCurrency?: string;
  fxRateToBase?: number;
  fxDate?: string;
};

export type BudgetsResponse = {
  month: string;
  items: BudgetItemDto[];
};

export type BudgetCreateRequest = {
  month: string;       // YYYY-MM
  categoryId: string;  // uuid
  limit: string;       // "5000.00"
};

export type BudgetCreateResponse = { id: string };

export type BudgetUpdateRequest = { limit?: string | null };

