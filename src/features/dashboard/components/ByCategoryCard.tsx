"use client";

import type { DashboardCategoryDto } from "../dashboard.types";

export function ByCategoryCard({ items }: { items: DashboardCategoryDto[] }) {
  return (
    <div
      style={{
        background: "var(--bg-surface)",
        border: "1px solid var(--border-default)",
        borderRadius: "var(--radius-lg)",
        padding: 16,
      }}
    >
      <div style={{ color: "var(--text-secondary)", fontWeight: 800, fontSize: 13 }}>
        Expenses by category
      </div>

      {items.length === 0 ? (
        <div style={{ marginTop: 10, color: "var(--text-muted)" }}>No expenses this month.</div>
      ) : (
        <div style={{ marginTop: 10, display: "grid", gap: 8 }}>
          {items.map((c) => (
            <div
              key={c.categoryId}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "10px 12px",
                borderRadius: 12,
                background: "var(--bg-surface-2)",
                border: "1px solid var(--border-default)",
              }}
            >
              <div style={{ color: "var(--text-secondary)", fontWeight: 700, fontSize: 13 }}>
                {c.categoryId}
              </div>
              <div style={{ color: "var(--text-primary)", fontWeight: 900 }}>{c.total} ₴</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
