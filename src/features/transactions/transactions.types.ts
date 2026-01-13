export type PaymentMethod = "cash" | "card" | "transfer" | "other";
export type TransactionType = "expense" | "income";

export type TransactionCategoryDto = {
  id: string;
  name: string;
  icon?: string | null;
};

export type TransactionCreateRequest = {
  type: TransactionType;
  amount: string;          // original amount string
  currency: string;        // original currency code
  occurredAt: string;      // ISO
  categoryId: string;
  paymentMethod: PaymentMethod;
  note?: string | null;
  clientRef?: string | null;
};

export type TransactionCreateResponse = { id: string };


export type TransactionDto = {
  id: string;
  type: TransactionType;

  // base
  amount: string;
  currency: string;

  occurredAt: string;
  category: TransactionCategoryDto;

  paymentMethod: PaymentMethod;
  note?: string | null;

  createdAt: string;
  updatedAt: string;

  // NEW: original + fx
  originalAmount: string;
  originalCurrency: string;
  fxRateToBase: number;
  fxDate: string;
};

export type TransactionsResponse = {
  items: TransactionDto[];
  nextCursor: string | null;
};

export type CreateTransactionPayload = {
  type: TransactionType;
  amount: string;          // original amount string
  currency: string;        // original currency code
  occurredAt: string;      // ISO
  categoryId: string;
  paymentMethod: PaymentMethod;
  note?: string | null;
  clientRef?: string | null;
};

export type UpdateTransactionPayload = {
  type?: TransactionType;
  amount?: string;         // original amount string
  currency?: string;       // original currency
  occurredAt?: string;     // ISO
  categoryId?: string;
  paymentMethod?: PaymentMethod;
  note?: string | null;
};
