"use client";

import type { BudgetItemDto } from "../budgets.types";

function toNumber(amountStr: string): number {
  // "3500.00" -> 3500
  const n = Number(String(amountStr).replace(",", "."));
  return Number.isFinite(n) ? n : 0;
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

export function BudgetCard(props: {
  item: BudgetItemDto;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const limit = toNumber(props.item.limit);
  const spent = toNumber(props.item.spent);
  const pct = limit > 0 ? clamp((spent / limit) * 100, 0, 999) : 0;

  let barColor = "var(--accent-primary)";
  if (props.item.status === "warning") barColor = "#f59e0b";
  if (props.item.status === "over") barColor = "var(--accent-danger)";

  return (
    <div
      style={{
        background: "var(--bg-surface)",
        border: "1px solid var(--border-default)",
        borderRadius: "var(--radius-lg)",
        padding: 16,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center" }}>
        <div style={{ display: "flex", gap: 10, alignItems: "center", minWidth: 0 }}>
          <div style={{ fontSize: 20 }}>{props.item.categoryIcon || "•"}</div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 900, color: "var(--text-primary)", fontSize: 14 }}>
              {props.item.categoryName}
            </div>
            <div style={{ color: "var(--text-muted)", fontSize: 12, marginTop: 2 }}>
              {props.item.spent} ₴ / {props.item.limit} ₴
            </div>
          </div>
        </div>

        <div style={{ display: "flex", gap: 8 }}>
          <button
            type="button"
            onClick={props.onEdit}
            style={{
              padding: "8px 10px",
              borderRadius: 12,
              background: "var(--bg-surface-2)",
              border: "1px solid var(--border-default)",
              color: "var(--text-primary)",
              fontWeight: 900,
            }}
          >
            Edit
          </button>

          <button
            type="button"
            onClick={props.onDelete}
            style={{
              padding: "8px 10px",
              borderRadius: 12,
              background: "transparent",
              border: "1px solid var(--border-default)",
              color: "var(--text-secondary)",
              fontWeight: 900,
            }}
          >
            Delete
          </button>
        </div>
      </div>

      <div style={{ marginTop: 12 }}>
        <div
          style={{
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
              width: `${Math.min(pct, 100)}%`,
              background: barColor,
            }}
          />
        </div>

        <div style={{ marginTop: 8, display: "flex", justifyContent: "space-between", fontSize: 12 }}>
          <div style={{ color: "var(--text-muted)" }}>{pct.toFixed(0)}%</div>
          <div style={{ color: "var(--text-secondary)", fontWeight: 800 }}>
            Remaining: {props.item.remaining} ₴
          </div>
        </div>
      </div>
    </div>
  );
}
