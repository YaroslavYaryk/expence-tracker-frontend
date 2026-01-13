"use client";

import { toNumber, convertAmount, formatMoney } from "@/lib/money/money";

type ByCategoryItem = { categoryId: string; total: string };
type Category = { id: string; name: string; icon?: string | null };

export function ByCategoryCardResolved(props: {
  items: ByCategoryItem[];
  categories: Category[];

  // NEW (optional)
  baseCurrency?: string;
  displayCurrency?: string;
  rateBaseToDisplay?: number;
}) {
  const baseCurrency = (props.baseCurrency || "UAH").toUpperCase();
  const displayCurrency = (props.displayCurrency || baseCurrency).toUpperCase();
  const rate = props.rateBaseToDisplay ?? 1;

  const catMap = new Map(props.categories.map((c) => [c.id, c] as const));

  const resolved = props.items
    .map((it) => {
      const cat = catMap.get(it.categoryId);
      const totalBase = toNumber(it.total);
      const total = convertAmount(totalBase, rate);

      return {
        id: it.categoryId,
        name: cat?.name || "Unknown",
        icon: cat?.icon || null,
        totalFmt: formatMoney(total, displayCurrency),
        totalBase,
      };
    })
    .sort((a, b) => b.totalBase - a.totalBase)
    .slice(0, 6);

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
        <div style={{ color: "var(--text-primary)", fontWeight: 900, fontSize: 14 }}>Expenses by category</div>
        <div style={{ color: "var(--text-muted)", fontSize: 12, fontWeight: 800 }}>{displayCurrency}</div>
      </div>

      {resolved.length === 0 ? (
        <div style={{ marginTop: 12, color: "var(--text-secondary)" }}>No expenses yet.</div>
      ) : (
        <div style={{ marginTop: 12, display: "grid", gap: 10 }}>
          {resolved.map((c) => (
            <div
              key={c.id}
              style={{
                background: "var(--bg-surface-2)",
                border: "1px solid var(--border-default)",
                borderRadius: 14,
                padding: 12,
                display: "flex",
                justifyContent: "space-between",
                gap: 10,
                alignItems: "center",
              }}
            >
              <div style={{ display: "flex", gap: 10, alignItems: "center", minWidth: 0 }}>
                <div style={{ fontSize: 18 }}>{c.icon || "•"}</div>
                <div
                  style={{
                    color: "var(--text-primary)",
                    fontWeight: 900,
                    fontSize: 13,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                  title={c.name}
                >
                  {c.name}
                </div>
              </div>

              <div style={{ color: "var(--text-primary)", fontWeight: 900, fontSize: 13 }}>
                {c.totalFmt}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
