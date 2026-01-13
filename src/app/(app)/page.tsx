// frontend/src/app/(app)/page.tsx
"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { formatMonthYYYYMM, addMonths, monthLabel } from "@/lib/date/month";

import { useDashboardSummary } from "@/features/dashboard/useDashboardSummary";
import { useCategoriesExpense } from "@/features/categories/useCategoriesExpense";
import { BalanceCard } from "@/features/dashboard/components/BalanceCard";
import { ByCategoryCardResolved } from "@/features/dashboard/components/ByCategoryCardResolved";
import { RecentCard } from "@/features/dashboard/components/RecentCard";

import { useBudgets } from "@/features/budgets/useBudgets";

import { CurrencySelect } from "@/features/fx/components/CurrencySelect";
import { useFxLatest } from "@/features/fx/useFxLatest";
import { useDisplayCurrency } from "@/features/fx/useDisplayCurrency";
import { useMe } from "@/features/me/useMe";

import { toNumber, convertAmount, formatMoney } from "@/lib/money/money";

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function AlertCard(props: {
  month: string;
  items: Array<{
    id: string;
    categoryName: string;
    categoryIcon?: string | null;
    limitFmt: string;
    spentFmt: string;
    remainingFmt: string;
    status: "on_track" | "warning" | "over";
    percentUsed: number;
  }>;
  onOpenBudgets: () => void;
}) {
  const hasAlerts = props.items.length > 0;

  return (
    <div
      style={{
        background: "var(--bg-surface)",
        border: "1px solid var(--border-default)",
        borderRadius: "var(--radius-lg)",
        padding: 16,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 10 }}>
        <div style={{ color: "var(--text-primary)", fontWeight: 900, fontSize: 14 }}>Budget alerts</div>

        <button
          type="button"
          onClick={props.onOpenBudgets}
          style={{
            padding: "8px 10px",
            borderRadius: 12,
            background: "transparent",
            border: "1px solid var(--border-default)",
            color: "var(--text-secondary)",
            fontWeight: 900,
            fontSize: 12,
          }}
        >
          Open budgets
        </button>
      </div>

      <div style={{ marginTop: 6, color: "var(--text-muted)", fontSize: 12 }}>For {props.month}</div>

      {!hasAlerts ? (
        <div style={{ marginTop: 12, color: "var(--text-secondary)" }}>No alerts. All budgets are on track ✅</div>
      ) : (
        <div style={{ marginTop: 12, display: "grid", gap: 10 }}>
          {props.items.map((b) => {
            const barColor =
              b.status === "over"
                ? "var(--accent-danger)"
                : b.status === "warning"
                ? "#f59e0b"
                : "var(--accent-primary)";

            const label =
              b.status === "over" ? "Over budget" : b.status === "warning" ? "Near limit" : "On track";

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
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                    <div style={{ fontSize: 18 }}>{b.categoryIcon || "•"}</div>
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
                        title={b.categoryName}
                      >
                        {b.categoryName}
                      </div>
                      <div style={{ color: "var(--text-muted)", fontSize: 12, marginTop: 2 }}>
                        {label} · {b.spentFmt} / {b.limitFmt}
                      </div>
                    </div>
                  </div>

                  <div style={{ textAlign: "right", flexShrink: 0 }}>
                    <div style={{ fontWeight: 900, color: "var(--text-primary)", fontSize: 13 }}>
                      {b.percentUsed.toFixed(0)}%
                    </div>
                    <div style={{ color: "var(--text-muted)", fontSize: 12 }}>Remaining: {b.remainingFmt}</div>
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
                      width: `${Math.min(100, Math.max(0, b.percentUsed))}%`,
                      background: barColor,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function DashboardPage() {
  const router = useRouter();
  const meQ = useMe();

  const [month, setMonth] = useState(() => formatMonthYYYYMM(new Date()));

  const summary = useDashboardSummary(month);
  const cats = useCategoriesExpense();
  const budgetsQ = useBudgets(month);

  const baseCurrency = (
    summary.data?.baseCurrency ||
    meQ.data?.baseCurrency ||
    "CZK"
  ).toUpperCase();

  const { displayCurrency, setDisplayCurrency } = useDisplayCurrency({
    baseCurrency,
    initialDisplayCurrency: meQ.data?.displayCurrency ?? null,
  });

  const fxQ = useFxLatest({ base: baseCurrency, quote: displayCurrency });
  const rate = baseCurrency === displayCurrency ? 1 : (fxQ.data?.rate ?? 1);

  const alerts = useMemo(() => {
    const items = budgetsQ.data?.items ?? [];
    if (!items.length) return [];

    const mapped = items.map((b) => {
      const spentN = toNumber(b.spent);
      const limitN = toNumber(b.limit);
      const remainingN = toNumber(b.remaining);

      const percentUsed = limitN > 0 ? clamp((spentN / limitN) * 100, 0, 999) : 0;

      return {
        id: b.id,
        categoryName: b.categoryName,
        categoryIcon: b.categoryIcon ?? null,
        status: b.status,
        percentUsed,
        spentFmt: formatMoney(convertAmount(spentN, rate), displayCurrency),
        limitFmt: formatMoney(convertAmount(limitN, rate), displayCurrency),
        remainingFmt: formatMoney(convertAmount(remainingN, rate), displayCurrency),
      };
    });

    const filtered = mapped.filter((x) => x.status === "warning" || x.status === "over");
    filtered.sort((a, b) => {
      const rank = (s: string) => (s === "over" ? 2 : s === "warning" ? 1 : 0);
      const r = rank(b.status) - rank(a.status);
      if (r !== 0) return r;
      return b.percentUsed - a.percentUsed;
    });

    return filtered.slice(0, 3);
  }, [budgetsQ.data, rate, displayCurrency]);

  return (
    <main style={{ padding: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, gap: 10 }}>
        <h2 style={{ margin: 0, fontSize: 20, color: "var(--text-primary)" }}>Dashboard</h2>

        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <CurrencySelect value={displayCurrency} onChange={setDisplayCurrency} />

          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <button
    type="button"
    onClick={() => router.push("/stats")}
    style={{
      height: 40,
      padding: "0 14px",
      borderRadius: 12,
      background: "var(--bg-surface)",
      border: "1px solid var(--border-default)",
      color: "var(--text-primary)",
      fontWeight: 900,
      whiteSpace: "nowrap",
    }}
  >
    Statistics
  </button>
            <button
              type="button"
              onClick={() => setMonth((m) => addMonths(m, -1))}
              style={{
                padding: "8px 10px",
                borderRadius: 12,
                background: "var(--bg-surface)",
                border: "1px solid var(--border-default)",
                color: "var(--text-primary)",
                fontWeight: 900,
              }}
            >
              ‹
            </button>

            <div style={{ color: "var(--text-secondary)", fontWeight: 900, fontSize: 13 }}>
              {monthLabel(month)}
            </div>

            <button
              type="button"
              onClick={() => setMonth((m) => addMonths(m, 1))}
              style={{
                padding: "8px 10px",
                borderRadius: 12,
                background: "var(--bg-surface)",
                border: "1px solid var(--border-default)",
                color: "var(--text-primary)",
                fontWeight: 900,
              }}
            >
              ›
            </button>
          </div>
        </div>
      </div>

      <div style={{ marginBottom: 12, color: "var(--text-muted)", fontSize: 12 }}>
        Base: <span style={{ color: "var(--text-primary)", fontWeight: 900 }}>{baseCurrency}</span> · Display:{" "}
        <span style={{ color: "var(--text-primary)", fontWeight: 900 }}>{displayCurrency}</span>
        {baseCurrency !== displayCurrency ? (
          <>
            {" "}
            · Rate:{" "}
            <span style={{ color: "var(--text-primary)", fontWeight: 900 }}>
              {fxQ.data ? parseFloat(fxQ.data.rate.toFixed(3)).toLocaleString() : "…"}
            </span>
            {fxQ.data?.asOf ? <span style={{ color: "var(--text-muted)" }}> (as of {fxQ.data.asOf})</span> : null}
          </>
        ) : null}
      </div>

      {summary.isLoading && <div style={{ color: "var(--text-secondary)" }}>Loading…</div>}

      {summary.isError && (
        <pre style={{ background: "#2a0f0f", border: "1px solid #7f1d1d", padding: 12, borderRadius: 12 }}>
          {String((summary.error as any)?.bodyText || (summary.error as any)?.message || summary.error)}
        </pre>
      )}

      {summary.data && (
        <div style={{ display: "grid", gap: 12 }}>
          {budgetsQ.isLoading ? (
            <div
              style={{
                background: "var(--bg-surface)",
                border: "1px solid var(--border-default)",
                borderRadius: "var(--radius-lg)",
                padding: 16,
                color: "var(--text-secondary)",
              }}
            >
              Loading budget alerts…
            </div>
          ) : budgetsQ.isError ? (
            <pre
              style={{
                background: "#2a0f0f",
                border: "1px solid #7f1d1d",
                padding: 12,
                borderRadius: 12,
                whiteSpace: "pre-wrap",
              }}
            >
              {String((budgetsQ.error as any)?.bodyText || (budgetsQ.error as any)?.message || budgetsQ.error)}
            </pre>
          ) : (
            <AlertCard month={monthLabel(month)} items={alerts} onOpenBudgets={() => router.push("/budgets")} />
          )}

          <BalanceCard
            balance={summary.data.balance}
            incomeTotal={summary.data.incomeTotal}
            expenseTotal={summary.data.expenseTotal}
            baseCurrency={baseCurrency}
            displayCurrency={displayCurrency}
            rateBaseToDisplay={rate}
          />

          <ByCategoryCardResolved
            items={summary.data.byCategory}
            categories={cats.data?.items ?? []}
            baseCurrency={baseCurrency}
            displayCurrency={displayCurrency}
            rateBaseToDisplay={rate}
          />

          <RecentCard
            items={summary.data.recent}
            baseCurrency={baseCurrency}
            displayCurrency={displayCurrency}
            rateBaseToDisplay={rate}
          />
        </div>
      )}
    </main>
  );
}
