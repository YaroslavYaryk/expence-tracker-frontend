import type { PaymentMethod, TransactionType } from "./transactions.types";

export type TransactionListItem = {
  id: string;
  type: TransactionType;
  amount: string;
  currency: string;
  occurredAt: string;
  category: {
    id: string;
    name: string;
    icon?: string | null;
  };
  paymentMethod: PaymentMethod;
  note?: string | null;
  createdAt: string;
  updatedAt: string;

  // NEW: original input + FX audit
  originalAmount: string;
  originalCurrency: string;
  fxRateToBase: number;
  fxDate: string;
};

export type TransactionsListResponse = {
  items: TransactionListItem[];
  nextCursor: string | null;
};
