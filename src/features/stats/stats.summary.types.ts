export type StatsByCategoryItem = {
  categoryId: string;
  name: string;
  icon?: string | null;
  total: string;     // base amount string, e.g. "1234.00"
  percent: number;   // 0..100
};

export type StatsSummaryResponse = {
  from: string; // YYYY-MM-DD
  to: string;   // YYYY-MM-DD

  // NEW: base currency for all monetary values in this response
  baseCurrency: string;

  incomeTotal: string;
  expenseTotal: string;
  balance: string;

  byCategory: StatsByCategoryItem[];
};
