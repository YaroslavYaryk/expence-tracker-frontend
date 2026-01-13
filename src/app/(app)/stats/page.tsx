// frontend/src/app/(app)/stats/page.tsx
"use client";

import { useMemo, useState } from "react";
import { useTimeseries } from "@/features/stats/useTimeseries";
import { useStatsSummary } from "@/features/stats/useStatsSummary";
import { RangeDatePicker } from "@/components/ui/RangeDatePicker";

import { CurrencySelect } from "@/features/fx/components/CurrencySelect";
import { useDisplayCurrency } from "@/features/fx/useDisplayCurrency";
import { useFxLatest } from "@/features/fx/useFxLatest";
import { useMe } from "@/features/me/useMe";

import { toNumber, convertAmount, formatMoney } from "@/lib/money/money";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

function pad2(n: number) {
  return String(n).padStart(2, "0");
}

function ymdFromDate(d: Date): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

function todayYmd() {
  return ymdFromDate(new Date());
}

function daysAgoYmd(days: number) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return ymdFromDate(d);
}

function StatCard(props: { label: string; value: string; accent?: "green" | "red" | "neutral" }) {
  let color = "var(--text-primary)";
  if (props.accent === "green") color = "var(--accent-primary)";
  if (props.accent === "red") color = "var(--accent-danger)";

  return (
    <div
      style={{
        background: "var(--bg-surface)",
        border: "1px solid var(--border-default)",
        borderRadius: "var(--radius-lg)",
        padding: 14,
      }}
    >
      <div style={{ color: "var(--text-muted)", fontSize: 12, fontWeight: 900 }}>{props.label}</div>
      <div style={{ marginTop: 6, fontSize: 18, fontWeight: 900, color }}>{props.value}</div>
    </div>
  );
}

function CategoryBreakdown(props: {
  items: { name: string; icon?: string | null; totalFormatted: string; percent: number }[];
}) {
  return (
    <div
      style={{
        background: "var(--bg-surface)",
        border: "1px solid var(--border-default)",
        borderRadius: "var(--radius-lg)",
        padding: 12,
      }}
    >
      <div style={{ color: "var(--text-secondary)", fontWeight: 900, fontSize: 12, marginBottom: 10 }}>
        Expenses by category
      </div>

      {props.items.length === 0 ? (
        <div style={{ color: "var(--text-muted)", fontSize: 12 }}>No expenses for selected period.</div>
      ) : (
        <div style={{ display: "grid", gap: 10 }}>
          {props.items.map((c, idx) => (
            <div
              key={`${c.name}-${idx}`}
              style={{
                background: "var(--bg-surface-2)",
                border: "1px solid var(--border-default)",
                borderRadius: 14,
                padding: 12,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "center" }}>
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

                <div style={{ textAlign: "right" }}>
                  <div style={{ color: "var(--text-primary)", fontWeight: 900, fontSize: 13 }}>
                    {c.totalFormatted}
                  </div>
                  <div style={{ color: "var(--text-muted)", fontSize: 12 }}>{c.percent.toFixed(1)}%</div>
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
                    width: `${Math.min(100, Math.max(0, c.percent))}%`,
                    background: "var(--accent-primary)",
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function StatsPage() {
  const meQ = useMe();

  const [granularity, setGranularity] = useState<"day" | "week" | "month">("day");
  const [range, setRange] = useState<{ from: string; to: string }>(() => ({
    from: daysAgoYmd(29),
    to: todayYmd(),
  }));
  const [pickerOpen, setPickerOpen] = useState(false);

  const summaryQ = useStatsSummary({ from: range.from, to: range.to });
  const timeseriesQ = useTimeseries({ from: range.from, to: range.to, granularity });

  const baseCurrency = (
    summaryQ.data?.baseCurrency ||
    meQ.data?.baseCurrency ||
    "UAH"
  ).toUpperCase();

  const { displayCurrency, setDisplayCurrency } = useDisplayCurrency({
    baseCurrency,
    initialDisplayCurrency: meQ.data?.displayCurrency ?? null,
  });

  const fxQ = useFxLatest({ base: baseCurrency, quote: displayCurrency });
  const rate = baseCurrency === displayCurrency ? 1 : (fxQ.data?.rate ?? 1);

  const formattedSummary = useMemo(() => {
    if (!summaryQ.data) return null;

    const incomeBase = toNumber(summaryQ.data.incomeTotal);
    const expenseBase = toNumber(summaryQ.data.expenseTotal);
    const balanceBase = toNumber(summaryQ.data.balance);

    const income = convertAmount(incomeBase, rate);
    const expense = convertAmount(expenseBase, rate);
    const balance = convertAmount(balanceBase, rate);

    return {
      incomeFmt: formatMoney(income, displayCurrency),
      expenseFmt: formatMoney(expense, displayCurrency),
      balanceFmt: formatMoney(balance, displayCurrency),
      balanceNegative: balance < 0,
      byCategory: summaryQ.data.byCategory.map((c) => {
        const totalBase = toNumber(c.total);
        const total = convertAmount(totalBase, rate);
        return {
          name: c.name,
          icon: c.icon ?? null,
          percent: c.percent,
          totalFormatted: formatMoney(total, displayCurrency),
        };
      }),
    };
  }, [summaryQ.data, rate, displayCurrency]);

  const chartData = useMemo(() => {
    const pts = timeseriesQ.data?.points ?? [];
    return pts.map((p) => {
      const incomeBase = toNumber(p.income);
      const expenseBase = toNumber(p.expense);
      const balanceBase = toNumber(p.balance);

      return {
        period: p.period,
        income: convertAmount(incomeBase, rate),
        expense: convertAmount(expenseBase, rate),
        balance: convertAmount(balanceBase, rate),
      };
    });
  }, [timeseriesQ.data, rate]);

  return (
    <main style={{ padding: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 10 }}>
        <h2 style={{ margin: "8px 0 16px", fontSize: 20, color: "var(--text-primary)" }}>Stats</h2>

        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <CurrencySelect value={displayCurrency} onChange={setDisplayCurrency} />
          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            style={{
              height: 44,
              padding: "0 14px",
              borderRadius: 14,
              border: "1px solid var(--border-default)",
              background: "var(--bg-surface)",
              color: "var(--text-primary)",
              fontWeight: 900,
            }}
          >
            {range.from} → {range.to}
          </button>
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
              {fxQ.data ? fxQ.data.rate.toFixed(3) : "…"}
            </span>
            {fxQ.data?.asOf ? <span style={{ color: "var(--text-muted)" }}> (as of {fxQ.data.asOf})</span> : null}
          </>
        ) : null}
      </div>

      {summaryQ.isLoading && <div style={{ color: "var(--text-secondary)", marginBottom: 12 }}>Loading summary…</div>}

      {summaryQ.isError && (
        <pre
          style={{
            background: "#2a0f0f",
            border: "1px solid #7f1d1d",
            padding: 12,
            borderRadius: 12,
            marginBottom: 12,
            whiteSpace: "pre-wrap",
          }}
        >
          {String((summaryQ.error as any)?.bodyText || (summaryQ.error as any)?.message || summaryQ.error)}
        </pre>
      )}

      {formattedSummary && (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 12 }}>
            <StatCard label="Income" value={formattedSummary.incomeFmt} accent="green" />
            <StatCard label="Expenses" value={formattedSummary.expenseFmt} accent="red" />
            <div style={{ gridColumn: "1 / -1" }}>
              <StatCard
                label="Result"
                value={formattedSummary.balanceFmt}
                accent={formattedSummary.balanceNegative ? "red" : "green"}
              />
            </div>
          </div>

          <div style={{ marginBottom: 12 }}>
            <CategoryBreakdown items={formattedSummary.byCategory} />
          </div>
        </>
      )}

      <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        {(["day", "week", "month"] as const).map((g) => {
          const active = granularity === g;
          return (
            <button
              key={g}
              type="button"
              onClick={() => setGranularity(g)}
              style={{
                flex: 1,
                height: 44,
                borderRadius: 14,
                border: active ? "2px solid var(--accent-primary)" : "1px solid var(--border-default)",
                background: active ? "var(--accent-primary-soft)" : "var(--bg-surface)",
                color: "var(--text-primary)",
                fontWeight: 900,
                textTransform: "capitalize",
              }}
            >
              {g}
            </button>
          );
        })}
      </div>

      {timeseriesQ.isLoading && <div style={{ color: "var(--text-secondary)" }}>Loading chart…</div>}

      {timeseriesQ.isError && (
        <pre style={{ background: "#2a0f0f", border: "1px solid #7f1d1d", padding: 12, borderRadius: 12, whiteSpace: "pre-wrap" }}>
          {String((timeseriesQ.error as any)?.bodyText || (timeseriesQ.error as any)?.message || timeseriesQ.error)}
        </pre>
      )}

      {!timeseriesQ.isLoading && !timeseriesQ.isError && (
        <div
          style={{
            background: "var(--bg-surface)",
            border: "1px solid var(--border-default)",
            borderRadius: "var(--radius-lg)",
            padding: 12,
          }}
        >
          <div style={{ color: "var(--text-secondary)", fontWeight: 900, fontSize: 12, marginBottom: 8 }}>
            Income / Expense / Balance · {displayCurrency}
          </div>

          <div style={{ width: "100%", height: 280 }}>
            <ResponsiveContainer>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="period" />
                <YAxis />
                <Tooltip
                  formatter={(value: any) => {
                    const n = typeof value === "number" ? value : Number(value);
                    return formatMoney(Number.isFinite(n) ? n : 0, displayCurrency);
                  }}
                />
                <Line type="monotone" dataKey="income" />
                <Line type="monotone" dataKey="expense" />
                <Line type="monotone" dataKey="balance" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {chartData.length === 0 ? (
            <div style={{ marginTop: 10, color: "var(--text-muted)", fontSize: 12 }}>No data for selected period.</div>
          ) : null}
        </div>
      )}

      <RangeDatePicker
        open={pickerOpen}
        value={{ from: range.from, to: range.to }}
        onClose={() => setPickerOpen(false)}
        onApply={(r) => {
          setRange(r);
          setPickerOpen(false);
        }}
      />
    </main>
  );
}
