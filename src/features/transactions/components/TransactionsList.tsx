"use client";

import { toNumber, convertAmount, formatMoney } from "@/lib/money/money";
import type { TransactionDto } from "@/features/transactions/transactions.types";

export function TransactionsList(props: {
  items: TransactionDto[];
  onOpen: (id: string) => void;

  baseCurrency: string;
  displayCurrency: string;
  rateBaseToDisplay: number;
}) {
  const baseCurrency = (props.baseCurrency || "CZK").toUpperCase();
  const displayCurrency = (props.displayCurrency || baseCurrency).toUpperCase();
  const rate = props.rateBaseToDisplay ?? 1;

  return (
    <div style={{ display: "grid", gap: 10 }}>
      {props.items.length === 0 ? (
        <div
          style={{
            background: "var(--bg-surface)",
            border: "1px solid var(--border-default)",
            borderRadius: "var(--radius-lg)",
            padding: 16,
            color: "var(--text-secondary)",
          }}
        >
          No transactions for this period.
        </div>
      ) : (
        props.items.map((tx) => {
          const amountBase = toNumber(tx.amount);
          const amountDisplay = convertAmount(amountBase, rate);
          const amountFmt = formatMoney(amountDisplay, displayCurrency);

          const sign = tx.type === "income" ? "+" : "−";
          const color = tx.type === "income" ? "var(--accent-primary)" : "var(--accent-danger)";

          const originalCurrency = (tx.originalCurrency || baseCurrency).toUpperCase();
          const showOriginal = originalCurrency !== baseCurrency;

          return (
            <button
              key={tx.id}
              type="button"
              onClick={() => props.onOpen(tx.id)}
              style={{
                textAlign: "left",
                width: "100%",
                background: "var(--bg-surface)",
                border: "1px solid var(--border-default)",
                borderRadius: "var(--radius-lg)",
                padding: 14,
                color: "var(--text-primary)",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "center" }}>
                <div style={{ display: "flex", gap: 10, alignItems: "center", minWidth: 0 }}>
                  <div style={{ fontSize: 18 }}>{tx.category.icon || "•"}</div>

                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        fontWeight: 900,
                        fontSize: 13,
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                      title={tx.category.name}
                    >
                      {tx.category.name}
                    </div>

                    <div style={{ marginTop: 3, color: "var(--text-muted)", fontSize: 12 }}>
                      {new Date(tx.occurredAt).toLocaleDateString()}
                      {tx.note ? <span style={{ marginLeft: 8 }}>· {tx.note}</span> : null}
                      {showOriginal ? (
                        <span style={{ marginLeft: 8 }}>
                          · original: {tx.originalAmount} {tx.originalCurrency}
                        </span>
                      ) : null}
                    </div>
                  </div>
                </div>

                <div style={{ fontWeight: 900, color, fontSize: 14, flexShrink: 0 }}>
                  {sign} {amountFmt}
                </div>
              </div>
            </button>
          );
        })
      )}
    </div>
  );
}
