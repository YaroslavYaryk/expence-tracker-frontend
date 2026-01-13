"use client";

import { toNumber, convertAmount, formatMoney } from "@/lib/money/money";

type RecentItem = {
  id: string;
  type: "expense" | "income";
  amount: string; // base
  currency: string; // base
  occurredAt: string;
  categoryId: string;
  categoryName: string;
  categoryIcon?: string | null;

  // NEW from backend
  originalAmount: string;
  originalCurrency: string;
  fxRateToBase: number;
  fxDate: string;
};

export function RecentCard(props: {
  items: RecentItem[];

  // NEW (optional)
  baseCurrency?: string;
  displayCurrency?: string;
  rateBaseToDisplay?: number;
}) {
  const baseCurrency = (props.baseCurrency || "UAH").toUpperCase();
  const displayCurrency = (props.displayCurrency || baseCurrency).toUpperCase();
  const rate = props.rateBaseToDisplay ?? 1;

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
        <div style={{ color: "var(--text-primary)", fontWeight: 900, fontSize: 14 }}>Recent</div>
        <div style={{ color: "var(--text-muted)", fontSize: 12, fontWeight: 800 }}>{displayCurrency}</div>
      </div>

      {props.items.length === 0 ? (
        <div style={{ marginTop: 12, color: "var(--text-secondary)" }}>No transactions yet.</div>
      ) : (
        <div style={{ marginTop: 12, display: "grid", gap: 10 }}>
          {props.items.map((tx) => {
            const baseAmount = toNumber(tx.amount);
            const displayAmount = convertAmount(baseAmount, rate);
            const amountFmt = formatMoney(displayAmount, displayCurrency);

            const sign = tx.type === "income" ? "+" : "−";
            const color = tx.type === "income" ? "var(--accent-primary)" : "var(--accent-danger)";

            const originalDifferent =
              tx.originalCurrency && tx.originalCurrency.toUpperCase() !== baseCurrency;

            return (
              <div
                key={tx.id}
                style={{
                  background: "var(--bg-surface-2)",
                  border: "1px solid var(--border-default)",
                  borderRadius: 14,
                  padding: 12,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "center" }}>
                  <div style={{ display: "flex", gap: 10, alignItems: "center", minWidth: 0 }}>
                    <div style={{ fontSize: 18 }}>{tx.categoryIcon || "•"}</div>
                    <div style={{ minWidth: 0 }}>
                      <div
                        style={{
                          color: "var(--text-primary)",
                          fontWeight: 900,
                          fontSize: 13,
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                        title={tx.categoryName}
                      >
                        {tx.categoryName}
                      </div>
                      <div style={{ marginTop: 2, color: "var(--text-muted)", fontSize: 12 }}>
                        {new Date(tx.occurredAt).toLocaleDateString()}
                        {originalDifferent ? (
                          <span style={{ marginLeft: 8 }}>
                            original: {tx.originalAmount} {tx.originalCurrency}
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  <div style={{ fontWeight: 900, color, fontSize: 14, flexShrink: 0 }}>
                    {sign} {amountFmt}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
