"use client";

import type { BudgetItemDto } from "@/features/budgets/budgets.types";

function statusRank(s: BudgetItemDto["status"]) {
  if (s === "over") return 0;
  if (s === "warning") return 1;
  return 2;
}

function asNumber(v: string) {
  const n = Number(String(v).replace(",", "."));
  return Number.isFinite(n) ? n : 0;
}

function pctUsed(item: BudgetItemDto) {
  const limit = asNumber(item.limit);
  const spent = asNumber(item.spent);
  if (limit <= 0) return 0;
  return (spent / limit) * 100;
}

export function BudgetAlertsCard(props: {
  monthLabel: string;
  items: BudgetItemDto[];
  onOpenBudgets: () => void;
}) {
  const relevant = props.items
    .filter((b) => b.status === "over" || b.status === "warning")
    .sort((a, b) => {
      const r = statusRank(a.status) - statusRank(b.status);
      if (r !== 0) return r;
      return pctUsed(b) - pctUsed(a);
    })
    .slice(0, 3);

  const overCount = props.items.filter((b) => b.status === "over").length;
  const warnCount = props.items.filter((b) => b.status === "warning").length;

  return (
    <div
      style={{
        background: "var(--bg-surface)",
        border: "1px solid var(--border-default)",
        borderRadius: "var(--radius-lg)",
        padding: 16,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "baseline" }}>
        <div>
          <div style={{ color: "var(--text-primary)", fontWeight: 900, fontSize: 14 }}>
            Budget alerts
          </div>
          <div style={{ marginTop: 4, color: "var(--text-muted)", fontSize: 12, fontWeight: 800 }}>
            {props.monthLabel} · {overCount} over · {warnCount} warning
          </div>
        </div>

        <button
          type="button"
          onClick={props.onOpenBudgets}
          style={{
            padding: "8px 10px",
            borderRadius: 12,
            border: "1px solid var(--border-default)",
            background: "var(--bg-surface-2)",
            color: "var(--text-primary)",
            fontWeight: 900,
          }}
        >
          View
        </button>
      </div>

      {relevant.length === 0 ? (
        <div style={{ marginTop: 12, color: "var(--text-secondary)", fontSize: 13 }}>
          All budgets are on track.
        </div>
      ) : (
        <div style={{ marginTop: 12, display: "grid", gap: 10 }}>
          {relevant.map((b) => {
            const pct = pctUsed(b);
            const barColor =
              b.status === "over" ? "var(--accent-danger)" : "#f59e0b";

            return (
              <div
                key={b.id}
                style={{
                  background: "var(--bg-surface-2)",
                  border: "1px solid var(--border-default)",
                  borderRadius: 14,
                  padding: 12,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "center" }}>
                  <div style={{ display: "flex", gap: 10, alignItems: "center", minWidth: 0 }}>
                    <div style={{ fontSize: 18 }}>{b.categoryIcon || "•"}</div>
                    <div style={{ minWidth: 0 }}>
                      <div
                        style={{
                          fontWeight: 900,
                          color: "var(--text-primary)",
                          fontSize: 13,
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                        title={b.categoryName}
                      >
                        {b.categoryName}
                      </div>
                      <div style={{ marginTop: 2, color: "var(--text-muted)", fontSize: 12, fontWeight: 800 }}>
                        {b.spent} ₴ / {b.limit} ₴
                      </div>
                    </div>
                  </div>

                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontWeight: 900, color: b.status === "over" ? "var(--accent-danger)" : "#f59e0b" }}>
                      {b.status.toUpperCase()}
                    </div>
                    <div style={{ color: "var(--text-muted)", fontSize: 12, fontWeight: 800 }}>
                      {pct.toFixed(0)}%
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    marginTop: 10,
                    height: 10,
                    borderRadius: 999,
                    background: "var(--bg-elevated)",
                    border: "1px solid var(--border-default)",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      height: "100%",
                      width: `${Math.min(100, Math.max(0, pct))}%`,
                      background: barColor,
                    }}
                  />
                </div>

                <div style={{ marginTop: 8, color: "var(--text-secondary)", fontSize: 12 }}>
                  Remaining: <span style={{ fontWeight: 900 }}>{b.remaining} ₴</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
