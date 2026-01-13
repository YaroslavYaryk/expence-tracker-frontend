// frontend/src/app/(app)/transactions/page.tsx
"use client";

import { useMemo, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { addMonths, formatMonthYYYYMM, monthLabel } from "@/lib/date/month";
import { useTransactionsInfinite } from "@/features/transactions/useTransactionsInfinite";
import { TransactionsList } from "@/features/transactions/components/TransactionsList";
import { useCategoriesByType } from "@/features/categories/useCategoriesByType";
import type { CategoryType } from "@/features/categories/categories.types";

import { CurrencySelect } from "@/features/fx/components/CurrencySelect";
import { useFxLatest } from "@/features/fx/useFxLatest";
import { useDisplayCurrency } from "@/features/fx/useDisplayCurrency";
import { useMe } from "@/features/me/useMe";

type PaymentMethod = "cash" | "card" | "transfer" | "other" | "";
type TxType = "" | "expense" | "income";

export default function TransactionsPage() {
  const router = useRouter();
  const meQ = useMe();

  const [month, setMonth] = useState(() => formatMonthYYYYMM(new Date()));
  const [qText, setQText] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("");
  const [type, setType] = useState<TxType>("");
  const [categoryId, setCategoryId] = useState<string>("");

  useEffect(() => {
    setCategoryId("");
  }, [type]);

  const categoryTypeForFilter: CategoryType | null =
    type === "expense" ? "expense" : type === "income" ? "income" : null;

  const catsQ = useCategoriesByType({
    type: (categoryTypeForFilter ?? "expense") as CategoryType,
    includeArchived: false,
  });

  const categories = categoryTypeForFilter ? (catsQ.data?.items ?? []) : [];

  const query = useTransactionsInfinite({
    month,
    q: qText.trim() ? qText.trim() : null,
    paymentMethod: paymentMethod || null,
    categoryId: categoryId || null,
    type: type || null,
  });

  const items = useMemo(() => query.data?.pages.flatMap((p) => p.items) ?? [], [query.data]);

  const baseCurrency = (meQ.data?.baseCurrency || items[0]?.currency || "CZK").toUpperCase();

  const { displayCurrency, setDisplayCurrency } = useDisplayCurrency({
    baseCurrency,
    initialDisplayCurrency: meQ.data?.displayCurrency ?? null,
  });

  const fxQ = useFxLatest({ base: baseCurrency, quote: displayCurrency });
  const rate = baseCurrency === displayCurrency ? 1 : (fxQ.data?.rate ?? 1);

  return (
    <main style={{ padding: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, gap: 10 }}>
        <h2 style={{ margin: 0, fontSize: 20, color: "var(--text-primary)" }}>Transactions</h2>

        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <CurrencySelect value={displayCurrency} onChange={setDisplayCurrency} />

          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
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
              {fxQ.data ? fxQ.data.rate.toFixed(3) : "…"}
            </span>
            {fxQ.data?.asOf ? <span style={{ color: "var(--text-muted)" }}> (as of {fxQ.data.asOf})</span> : null}
          </>
        ) : null}
      </div>

      <div
        style={{
          background: "var(--bg-surface)",
          border: "1px solid var(--border-default)",
          borderRadius: "var(--radius-lg)",
          padding: 12,
          marginBottom: 12,
        }}
      >
        <input
          value={qText}
          onChange={(e) => setQText(e.target.value)}
          placeholder="Search note…"
          style={{
            width: "100%",
            background: "var(--bg-elevated)",
            border: "1px solid var(--input-border)",
            borderRadius: "var(--radius-md)",
            padding: "10px 12px",
            fontWeight: 800,
            color: "var(--text-primary)",
          }}
        />

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 10 }}>
          <select
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
            style={{
              width: "100%",
              background: "var(--bg-elevated)",
              border: "1px solid var(--input-border)",
              borderRadius: "var(--radius-md)",
              padding: "10px 12px",
              color: "var(--text-primary)",
              fontWeight: 800,
            }}
          >
            <option value="">Any payment</option>
            <option value="card">card</option>
            <option value="cash">cash</option>
            <option value="transfer">transfer</option>
            <option value="other">other</option>
          </select>

          <select
            value={type}
            onChange={(e) => setType(e.target.value as TxType)}
            style={{
              width: "100%",
              background: "var(--bg-elevated)",
              border: "1px solid var(--input-border)",
              borderRadius: "var(--radius-md)",
              padding: "10px 12px",
              color: "var(--text-primary)",
              fontWeight: 800,
            }}
          >
            <option value="">All types</option>
            <option value="expense">expense</option>
            <option value="income">income</option>
          </select>

          <div style={{ gridColumn: "1 / -1" }}>
            <select
              value={categoryId}
              disabled={!categoryTypeForFilter}
              onChange={(e) => setCategoryId(e.target.value)}
              style={{
                width: "100%",
                background: "var(--bg-elevated)",
                border: "1px solid var(--input-border)",
                borderRadius: "var(--radius-md)",
                padding: "10px 12px",
                color: "var(--text-primary)",
                fontWeight: 800,
                opacity: categoryTypeForFilter ? 1 : 0.6,
              }}
            >
              <option value="">
                {categoryTypeForFilter ? `Any category (${categoryTypeForFilter})` : "Select a type to filter by category"}
              </option>

              {categoryTypeForFilter
                ? categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.icon ? `${c.icon} ` : ""}
                      {c.name}
                    </option>
                  ))
                : null}
            </select>

            {!categoryTypeForFilter ? (
              <div style={{ marginTop: 6, color: "var(--text-muted)", fontSize: 12 }}>
                Category filter is available after selecting “expense” or “income”.
              </div>
            ) : catsQ.isLoading ? (
              <div style={{ marginTop: 6, color: "var(--text-muted)", fontSize: 12 }}>Loading categories…</div>
            ) : null}
          </div>
        </div>

        <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
          <button
            type="button"
            onClick={() => {
              setQText("");
              setPaymentMethod("");
              setType("");
              setCategoryId("");
            }}
            style={{
              flex: 1,
              height: 44,
              borderRadius: 14,
              border: "1px solid var(--border-default)",
              background: "transparent",
              color: "var(--text-secondary)",
              fontWeight: 900,
            }}
          >
            Reset
          </button>

        </div>
      </div>

      {query.isLoading && <div style={{ color: "var(--text-secondary)" }}>Loading…</div>}

      {query.isError && (
        <pre style={{ background: "#2a0f0f", border: "1px solid #7f1d1d", padding: 12, borderRadius: 12 }}>
          {String((query.error as any)?.bodyText || (query.error as any)?.message || query.error)}
        </pre>
      )}

      {!query.isLoading && !query.isError && (
        <TransactionsList
          items={items}
          onOpen={(id) => router.push(`/transactions/${id}`)}
          baseCurrency={baseCurrency}
          displayCurrency={displayCurrency}
          rateBaseToDisplay={rate}
        />
      )}

      <div style={{ height: 12 }} />

      <div style={{ display: "flex", justifyContent: "center" }}>
        <button
          type="button"
          disabled={!query.hasNextPage || query.isFetchingNextPage}
          onClick={() => query.fetchNextPage()}
          style={{
            height: 44,
            padding: "0 14px",
            borderRadius: 999,
            background: "var(--bg-surface)",
            border: "1px solid var(--border-default)",
            color: "var(--text-primary)",
            fontWeight: 900,
          }}
        >
          {query.isFetchingNextPage ? "Loading…" : query.hasNextPage ? "Load more" : "No more"}
        </button>
      </div>
    </main>
  );
}
