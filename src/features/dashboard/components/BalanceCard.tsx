"use client";

import { toNumber, convertAmount, formatMoney } from "@/lib/money/money";

export function BalanceCard(props: {
  balance: string;
  incomeTotal: string;
  expenseTotal: string;

  // NEW (optional)
  baseCurrency?: string;
  displayCurrency?: string;
  rateBaseToDisplay?: number;
}) {
  const baseCurrency = (props.baseCurrency || "UAH").toUpperCase();
  const displayCurrency = (props.displayCurrency || baseCurrency).toUpperCase();
  const rate = props.rateBaseToDisplay ?? 1;

  const incomeBase = toNumber(props.incomeTotal);
  const expenseBase = toNumber(props.expenseTotal);
  const balanceBase = toNumber(props.balance);

  const income = convertAmount(incomeBase, rate);
  const expense = convertAmount(expenseBase, rate);
  const balance = convertAmount(balanceBase, rate);

  const incomeFmt = formatMoney(income, displayCurrency);
  const expenseFmt = formatMoney(expense, displayCurrency);
  const balanceFmt = formatMoney(balance, displayCurrency);

  const balanceColor = balance < 0 ? "var(--accent-danger)" : "var(--accent-primary)";

  return (
    <div
      style={{
        background: "var(--bg-surface)",
        border: "1px solid var(--border-default)",
        borderRadius: "var(--radius-lg)",
        padding: 16,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "baseline" }}>
        <div style={{ color: "var(--text-primary)", fontWeight: 900, fontSize: 14 }}>Balance</div>
        <div style={{ color: "var(--text-muted)", fontSize: 12, fontWeight: 800 }}>
          {displayCurrency}
          {displayCurrency !== baseCurrency ? <span> (base {baseCurrency})</span> : null}
        </div>
      </div>

      <div style={{ marginTop: 10, fontSize: 28, fontWeight: 900, color: balanceColor }}>
        {balanceFmt}
      </div>

      <div style={{ marginTop: 12, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        <div
          style={{
            background: "var(--bg-surface-2)",
            border: "1px solid var(--border-default)",
            borderRadius: 14,
            padding: 12,
          }}
        >
          <div style={{ color: "var(--text-muted)", fontSize: 12, fontWeight: 900 }}>Income</div>
          <div style={{ marginTop: 6, color: "var(--text-primary)", fontWeight: 900 }}>{incomeFmt}</div>
        </div>

        <div
          style={{
            background: "var(--bg-surface-2)",
            border: "1px solid var(--border-default)",
            borderRadius: 14,
            padding: 12,
          }}
        >
          <div style={{ color: "var(--text-muted)", fontSize: 12, fontWeight: 900 }}>Expenses</div>
          <div style={{ marginTop: 6, color: "var(--text-primary)", fontWeight: 900 }}>{expenseFmt}</div>
        </div>
      </div>
    </div>
  );
}
