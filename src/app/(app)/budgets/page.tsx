"use client";

import { useEffect, useMemo, useState } from "react";
import { addMonths, formatMonthYYYYMM, monthLabel } from "@/lib/date/month";
import { useBudgets } from "@/features/budgets/useBudgets";
import { useCreateBudget } from "@/features/budgets/useCreateBudget";
import { useUpdateBudget } from "@/features/budgets/useUpdateBudget";
import { useDeleteBudget } from "@/features/budgets/useDeleteBudget";
import { useCategoriesExpense } from "@/features/categories/useCategoriesExpense";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { ConfirmModal } from "@/components/ui/ConfirmModal";

import { CurrencySelect } from "@/features/fx/components/CurrencySelect";
import { useFxLatest } from "@/features/fx/useFxLatest";
import { useFxRate } from "@/features/fx/useFxRate";
import { useDisplayCurrency } from "@/features/fx/useDisplayCurrency";
import { useMe } from "@/features/me/useMe";

import { toNumber, convertAmount, formatMoney } from "@/lib/money/money";
import type { BudgetStatus } from "@/features/budgets/budgets.types";

function toTwoDecimalsString(v: string) {
  const s = v.trim().replace(",", ".");
  if (!s) return s;
  if (/^\d+$/.test(s)) return `${s}.00`;
  if (/^\d+\.\d$/.test(s)) return `${s}0`;
  return s;
}

function pctUsed(limit: string, spent: string) {
  const l = toNumber(limit);
  const s = toNumber(spent);
  if (l <= 0) return 0;
  return (s / l) * 100;
}

function statusRank(s: BudgetStatus) {
  if (s === "over") return 0;
  if (s === "warning") return 1;
  return 2;
}

function StatusBadge(props: { status: BudgetStatus }) {
  const text = props.status === "over" ? "OVER" : props.status === "warning" ? "WARN" : "OK";
  const bg =
    props.status === "over"
      ? "rgba(239, 68, 68, 0.15)"
      : props.status === "warning"
      ? "rgba(245, 158, 11, 0.15)"
      : "rgba(34, 197, 94, 0.12)";

  const border =
    props.status === "over"
      ? "rgba(239, 68, 68, 0.35)"
      : props.status === "warning"
      ? "rgba(245, 158, 11, 0.35)"
      : "rgba(34, 197, 94, 0.30)";

  const color =
    props.status === "over"
      ? "var(--accent-danger)"
      : props.status === "warning"
      ? "#f59e0b"
      : "var(--accent-primary)";

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        height: 22,
        padding: "0 8px",
        borderRadius: 999,
        border: `1px solid ${border}`,
        background: bg,
        color,
        fontWeight: 900,
        fontSize: 11,
        letterSpacing: 0.6,
      }}
    >
      {text}
    </span>
  );
}

function BudgetCard(props: {
  item: {
    id: string;
    categoryName: string;
    categoryIcon?: string | null;
    limit: string;
    spent: string;
    remaining: string;
    limitFmt: string;
    spentFmt: string;
    remainingFmt: string;
    status: BudgetStatus;
  };
  onEdit: () => void;
  onDelete: () => void;
}) {
  const p = pctUsed(props.item.limit, props.item.spent);

  const barColor =
    props.item.status === "over"
      ? "var(--accent-danger)"
      : props.item.status === "warning"
      ? "#f59e0b"
      : "var(--accent-primary)";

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
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <div
                style={{
                  fontWeight: 900,
                  color: "var(--text-primary)",
                  fontSize: 14,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  maxWidth: 220,
                }}
                title={props.item.categoryName}
              >
                {props.item.categoryName}
              </div>
              <StatusBadge status={props.item.status} />
            </div>

            <div style={{ color: "var(--text-muted)", fontSize: 12, marginTop: 3 }}>
              {props.item.spentFmt} / {props.item.limitFmt}
            </div>
          </div>
        </div>

        <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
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
              width: `${Math.min(p, 100)}%`,
              background: barColor,
            }}
          />
        </div>

        <div style={{ marginTop: 8, display: "flex", justifyContent: "space-between", fontSize: 12 }}>
          <div style={{ color: "var(--text-muted)", fontWeight: 800 }}>{p.toFixed(0)}%</div>
          <div style={{ color: "var(--text-secondary)", fontWeight: 900 }}>
            Remaining: {props.item.remainingFmt}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function BudgetsPage() {
  const meQ = useMe();

  const [month, setMonth] = useState(() => formatMonthYYYYMM(new Date()));
  const monthFxDate = `${month}-01`;

  const budgets = useBudgets(month);
  const cats = useCategoriesExpense();

  const createBudget = useCreateBudget(month);
  const updateBudget = useUpdateBudget(month);
  const deleteBudget = useDeleteBudget(month);

  const categories = cats.data?.items ?? [];

  // DB/base currency (UAH)
  const baseCurrency = (meQ.data?.baseCurrency || "UAH").toUpperCase();

  console.log(meQ.data, 'sksksk')
  // UI default currency (CZK)
  const uiDefaultCurrency = (meQ.data?.displayCurrency || "CZK").toUpperCase();

  // Display currency selector for showing totals on this page
  const { displayCurrency, setDisplayCurrency } = useDisplayCurrency({
    baseCurrency,
    initialDisplayCurrency: meQ.data?.displayCurrency ?? null,
  });

  console.log(displayCurrency, setDisplayCurrency, 'here')

  const fxLatestQ = useFxLatest({ base: baseCurrency, quote: displayCurrency });
  const displayRate = baseCurrency === displayCurrency ? 1 : (fxLatestQ.data?.rate ?? 1);

  // Create sheet state
  const [createOpen, setCreateOpen] = useState(false);
  const [createCategoryId, setCreateCategoryId] = useState<string>("");
  const [createLimit, setCreateLimit] = useState<string>("");
  const [createCurrency, setCreateCurrency] = useState<string>(uiDefaultCurrency);
  const [lastUiDefaultForCreate, setLastUiDefaultForCreate] = useState<string>(uiDefaultCurrency);

  // Sync createCurrency with uiDefaultCurrency ONLY if user didn't change it manually
  useEffect(() => {
    const next = uiDefaultCurrency.toUpperCase();
    if (lastUiDefaultForCreate !== next) {
      setCreateCurrency((prev) => (prev.toUpperCase() === lastUiDefaultForCreate.toUpperCase() ? next : prev));
      setLastUiDefaultForCreate(next);
    }
  }, [uiDefaultCurrency, lastUiDefaultForCreate]);

  const createFxQ = useFxRate({ base: createCurrency, quote: baseCurrency, asOf: monthFxDate });

  // Edit sheet state
  const [editOpen, setEditOpen] = useState(false);
  const [editId, setEditId] = useState<string>("");
  const [editLimit, setEditLimit] = useState<string>("");
  const [editCurrency, setEditCurrency] = useState<string>(uiDefaultCurrency);
  const [lastUiDefaultForEdit, setLastUiDefaultForEdit] = useState<string>(uiDefaultCurrency);

  useEffect(() => {
    const next = uiDefaultCurrency.toUpperCase();
    if (lastUiDefaultForEdit !== next) {
      setEditCurrency((prev) => (prev.toUpperCase() === lastUiDefaultForEdit.toUpperCase() ? next : prev));
      setLastUiDefaultForEdit(next);
    }
  }, [uiDefaultCurrency, lastUiDefaultForEdit]);

  const editFxQ = useFxRate({ base: editCurrency, quote: baseCurrency, asOf: monthFxDate });

  // Delete confirm
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string>("");

  const itemsSorted = useMemo(() => {
    const raw = budgets.data?.items ?? [];
    const copy = [...raw];
    copy.sort((a, b) => {
      const r = statusRank(a.status) - statusRank(b.status);
      if (r !== 0) return r;
      const pb = pctUsed(b.limit, b.spent);
      const pa = pctUsed(a.limit, a.spent);
      return pb - pa;
    });
    return copy;
  }, [budgets.data]);

  const itemsForUi = useMemo(() => {
    return itemsSorted.map((b) => {
      const spentN = toNumber(b.spent);
      const limitN = toNumber(b.limit);
      const remainingN = toNumber(b.remaining);

      return {
        ...b,
        spentFmt: formatMoney(convertAmount(spentN, displayRate), displayCurrency),
        limitFmt: formatMoney(convertAmount(limitN, displayRate), displayCurrency),
        remainingFmt: formatMoney(convertAmount(remainingN, displayRate), displayCurrency),
      };
    });
  }, [itemsSorted, displayRate, displayCurrency]);

  const canCreate = !!createCategoryId && !!createLimit && !createBudget.isPending;
  const canSaveEdit = !!editId && !!editLimit && !updateBudget.isPending;

  return (
    <main style={{ padding: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, gap: 10 }}>
        <h2 style={{ margin: 0, fontSize: 20, color: "var(--text-primary)" }}>Budgets</h2>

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

            <div style={{ color: "var(--text-secondary)", fontWeight: 900, fontSize: 13, minWidth: 70, textAlign: "center" }}>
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
        Base (DB): <span style={{ color: "var(--text-primary)", fontWeight: 900 }}>{baseCurrency}</span> · Display:{" "}
        <span style={{ color: "var(--text-primary)", fontWeight: 900 }}>{displayCurrency}</span>
        {baseCurrency !== displayCurrency ? (
          <>
            {" "}
            · Rate:{" "}
            <span style={{ color: "var(--text-primary)", fontWeight: 900 }}>
              {fxLatestQ.data ? fxLatestQ.data.rate.toFixed(3) : "…"}
            </span>
            {fxLatestQ.data?.asOf ? <span style={{ color: "var(--text-muted)" }}> (as of {fxLatestQ.data.asOf})</span> : null}
          </>
        ) : null}
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 12 }}>
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          style={{
            height: 44,
            padding: "0 14px",
            borderRadius: 14,
            border: "1px solid rgba(0,0,0,0.2)",
            background: "var(--accent-primary)",
            color: "#ffffff",
            fontWeight: 900,
          }}
        >
          + Create budget
        </button>
      </div>

      {budgets.isLoading && <div style={{ color: "var(--text-secondary)" }}>Loading…</div>}

      {budgets.isError && (
        <pre style={{ background: "#2a0f0f", border: "1px solid #7f1d1d", padding: 12, borderRadius: 12 }}>
          {String((budgets.error as any)?.bodyText || (budgets.error as any)?.message || budgets.error)}
        </pre>
      )}

      {!budgets.isLoading && !budgets.isError && (
        <div style={{ display: "grid", gap: 12 }}>
          {itemsForUi.length === 0 ? (
            <div
              style={{
                background: "var(--bg-surface)",
                border: "1px solid var(--border-default)",
                borderRadius: "var(--radius-lg)",
                padding: 16,
                color: "var(--text-secondary)",
              }}
            >
              No budgets yet. Tap “Create budget”.
            </div>
          ) : (
            itemsForUi.map((b) => (
              <BudgetCard
                key={b.id}
                item={{
                  id: b.id,
                  categoryName: b.categoryName,
                  categoryIcon: b.categoryIcon ?? null,
                  limit: b.limit,
                  spent: b.spent,
                  remaining: b.remaining,
                  limitFmt: (b as any).limitFmt,
                  spentFmt: (b as any).spentFmt,
                  remainingFmt: (b as any).remainingFmt,
                  status: b.status,
                }}
                onEdit={() => {
                  setEditId(b.id);
                  setEditLimit(b.limit);
                  // default edit currency = UI default (CZK)
                  setEditCurrency(uiDefaultCurrency);
                  setEditOpen(true);
                }}
                onDelete={() => {
                  setDeleteId(b.id);
                  setDeleteOpen(true);
                }}
              />
            ))
          )}
        </div>
      )}

      {/* Create sheet */}
      <BottomSheet open={createOpen} title="Create budget" onClose={() => setCreateOpen(false)}>
        <div style={{ display: "grid", gap: 10 }}>
          <select
            value={createCategoryId}
            onChange={(e) => setCreateCategoryId(e.target.value)}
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
            <option value="">Select category</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.icon ? `${c.icon} ` : ""}
                {c.name}
              </option>
            ))}
          </select>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 120px", gap: 10 }}>
            <input
              inputMode="decimal"
              value={createLimit}
              onChange={(e) => setCreateLimit(e.target.value)}
              onBlur={() => setCreateLimit((v) => (v ? toTwoDecimalsString(v) : v))}
              placeholder="Limit (e.g. 5000.00)"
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
            <CurrencySelect value={createCurrency} onChange={setCreateCurrency} />
          </div>

          <div style={{ color: "var(--text-muted)", fontSize: 12 }}>
            Stored in base currency:{" "}
            <span style={{ color: "var(--text-primary)", fontWeight: 900 }}>{baseCurrency}</span> (rate date: {monthFxDate})
            {createCurrency.toUpperCase() !== baseCurrency.toUpperCase() ? (
              <>
                {" "}
                · {createCurrency.toUpperCase()}→{baseCurrency.toUpperCase()} rate:{" "}
                <span style={{ color: "var(--text-primary)", fontWeight: 900 }}>
                  {createFxQ.data ? createFxQ.data.rate : "…"}
                </span>
              </>
            ) : null}
          </div>

          <button
            type="button"
            disabled={!canCreate}
            onClick={async () => {
              try {
                await createBudget.mutateAsync({
                  month,
                  categoryId: createCategoryId,
                  limit: toTwoDecimalsString(createLimit),
                  currency: createCurrency,
                });

                setCreateCategoryId("");
                setCreateLimit("");
                setCreateOpen(false);
              } catch (e: any) {
                alert(e?.bodyText || e?.message || String(e));
              }
            }}
            style={{
              height: 48,
              borderRadius: 14,
              border: "1px solid var(--border-default)",
              fontWeight: 900,
              fontSize: 16,
              background: canCreate ? "var(--accent-primary)" : "var(--bg-surface-2)",
              color: canCreate ? "#fff" : "var(--text-muted)",
            }}
          >
            {createBudget.isPending ? "Creating…" : "Create"}
          </button>
        </div>
      </BottomSheet>

      {/* Edit sheet */}
      <BottomSheet open={editOpen} title="Edit budget" onClose={() => setEditOpen(false)}>
        <div style={{ display: "grid", gap: 10 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 120px", gap: 10 }}>
            <input
              inputMode="decimal"
              value={editLimit}
              onChange={(e) => setEditLimit(e.target.value)}
              onBlur={() => setEditLimit((v) => (v ? toTwoDecimalsString(v) : v))}
              placeholder="New limit"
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
            <CurrencySelect value={editCurrency} onChange={setEditCurrency} />
          </div>

          <div style={{ color: "var(--text-muted)", fontSize: 12 }}>
            Stored in base currency:{" "}
            <span style={{ color: "var(--text-primary)", fontWeight: 900 }}>{baseCurrency}</span> (rate date: {monthFxDate})
            {editCurrency.toUpperCase() !== baseCurrency.toUpperCase() ? (
              <>
                {" "}
                · {editCurrency.toUpperCase()}→{baseCurrency.toUpperCase()} rate:{" "}
                <span style={{ color: "var(--text-primary)", fontWeight: 900 }}>
                  {editFxQ.data ? editFxQ.data.rate : "…"}
                </span>
              </>
            ) : null}
          </div>

          <button
            type="button"
            disabled={!canSaveEdit}
            onClick={async () => {
              try {
                await updateBudget.mutateAsync({
                  id: editId,
                  limit: toTwoDecimalsString(editLimit),
                  currency: editCurrency,
                });
                setEditOpen(false);
              } catch (e: any) {
                alert(e?.bodyText || e?.message || String(e));
              }
            }}
            style={{
              height: 48,
              borderRadius: 14,
              border: "1px solid var(--border-default)",
              fontWeight: 900,
              fontSize: 16,
              background: canSaveEdit ? "var(--accent-primary)" : "var(--bg-surface-2)",
              color: canSaveEdit ? "#02130f" : "var(--text-muted)",
            }}
          >
            {updateBudget.isPending ? "Saving…" : "Save"}
          </button>
        </div>
      </BottomSheet>

      <ConfirmModal
        open={deleteOpen}
        title="Delete budget?"
        description="This action can’t be undone."
        confirmText="Delete"
        cancelText="Cancel"
        destructive
        onCancel={() => setDeleteOpen(false)}
        onConfirm={async () => {
          try {
            await deleteBudget.mutateAsync(deleteId);
            setDeleteOpen(false);
          } catch (e: any) {
            alert(e?.bodyText || e?.message || String(e));
          }
        }}
      />
    </main>
  );
}
