// frontend/src/app/(app)/transactions/[id]/page.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";

import { useTransaction } from "@/features/transactions/useTransaction";
import { useUpdateTransaction } from "@/features/transactions/useUpdateTransaction";

import { useCategoriesByType } from "@/features/categories/useCategoriesByType";
import type { CategoryType } from "@/features/categories/categories.types";
import type { PaymentMethod } from "@/features/transactions/transactions.types";

import { useMe } from "@/features/me/useMe";
import { CurrencySelect } from "@/features/fx/components/CurrencySelect";
import { useFxRate } from "@/features/fx/useFxRate";

import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { SingleDatePicker } from "@/components/ui/SingleDatePicker";
import { useApiClient } from "@/lib/api/apiClient";

const FormSchema = z.object({
  amount: z
    .string()
    .min(1, "Amount is required")
    .regex(/^\d+(\.\d{1,2})?$/, "Invalid amount format"),
  categoryId: z.string().uuid("Select a category"),
  paymentMethod: z.enum(["cash", "card", "transfer", "other"]),
  note: z.string().max(500).optional(),
});

type FormValues = z.infer<typeof FormSchema>;

function normalizeAmountInput(v: string) {
  return v.trim().replace(",", ".");
}

function toTwoDecimalsString(v: string) {
  const s = v.trim().replace(",", ".");
  if (!s) return s;
  if (/^\d+$/.test(s)) return `${s}.00`;
  if (/^\d+\.\d$/.test(s)) return `${s}0`;
  return s;
}

function todayYmd() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function yesterdayYmd() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function ymdToIsoNoon(ymd: string) {
  const [y, m, d] = ymd.split("-").map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1, 12, 0, 0);
  return dt.toISOString();
}

function SectionCard(props: { title: string; children: React.ReactNode; subtitle?: string }) {
  return (
    <section
      style={{
        background: "var(--bg-surface)",
        border: "1px solid var(--border-default)",
        borderRadius: "var(--radius-lg)",
        padding: 16,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <div style={{ fontSize: 14, fontWeight: 800, color: "var(--text-primary)" }}>{props.title}</div>
        {props.subtitle ? (
          <div style={{ fontSize: 12, color: "var(--text-muted)", fontWeight: 700 }}>{props.subtitle}</div>
        ) : null}
      </div>

      <div style={{ marginTop: 10 }}>{props.children}</div>
    </section>
  );
}

export default function EditTransactionPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params.id;

  const qc = useQueryClient();
  const { apiJson } = useApiClient();

  const meQ = useMe();
  const baseCurrency = (meQ.data?.baseCurrency || "CZK").toUpperCase();

  const txQ = useTransaction(id);
  const updateTx = useUpdateTransaction(id);

  const [txType, setTxType] = useState<CategoryType>("expense");

  const [occurredYmd, setOccurredYmd] = useState<string>(() => todayYmd());
  const [datePickerOpen, setDatePickerOpen] = useState(false);

  const [inputCurrency, setInputCurrency] = useState<string>(baseCurrency);

  const catsQ = useCategoriesByType({ type: txType, includeArchived: false });
  const categories = catsQ.data?.items ?? [];

  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      amount: "",
      categoryId: "",
      paymentMethod: "card",
      note: "",
    },
    mode: "onChange",
  });

  useEffect(() => {
    if (!txQ.data) return;

    setTxType(txQ.data.type);

    // IMPORTANT: редагуємо original amount/currency (не base)
    form.setValue("amount", txQ.data.originalAmount, { shouldValidate: true });
    setInputCurrency((txQ.data.originalCurrency || baseCurrency).toUpperCase());

    form.setValue("categoryId", txQ.data.category.id, { shouldValidate: true });
    form.setValue("paymentMethod", txQ.data.paymentMethod, { shouldValidate: true });
    form.setValue("note", txQ.data.note ?? "", { shouldValidate: true });

    if (txQ.data.occurredAt) setOccurredYmd(txQ.data.occurredAt.slice(0, 10));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [txQ.data]);

  const fxQ = useFxRate({
    base: inputCurrency,
    quote: baseCurrency,
    asOf: occurredYmd,
  });

  const canSave = form.formState.isValid && !txQ.isLoading && !updateTx.isPending && !meQ.isLoading;

  if (txQ.isLoading) {
    return <main style={{ padding: 16, color: "var(--text-secondary)" }}>Loading…</main>;
  }

  if (txQ.isError) {
    return (
      <main style={{ padding: 16 }}>
        <h2 style={{ margin: "8px 0 16px", fontSize: 20, color: "var(--text-primary)" }}>Edit transaction</h2>
        <pre style={{ background: "#2a0f0f", border: "1px solid #7f1d1d", padding: 12, borderRadius: 12 }}>
          {String((txQ.error as any)?.bodyText || (txQ.error as any)?.message || txQ.error)}
        </pre>
      </main>
    );
  }

  const tx = txQ.data!;

  const fxHint = useMemo(() => {
    const a = inputCurrency.toUpperCase();
    const b = baseCurrency.toUpperCase();
    if (a === b) return `Saved in base currency: ${baseCurrency}`;
    if (fxQ.isLoading) return `Rate ${a}→${b} for ${occurredYmd}: loading…`;
    if (fxQ.isError) return `Rate ${a}→${b} for ${occurredYmd}: unavailable`;
    return `Rate ${a}→${b} for ${occurredYmd}: ${fxQ.data?.rate}`;
  }, [inputCurrency, baseCurrency, occurredYmd, fxQ.isLoading, fxQ.isError, fxQ.data]);

  return (
    <main style={{ padding: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12 }}>
        <h2 style={{ margin: "8px 0 16px", fontSize: 20, color: "var(--text-primary)" }}>Edit transaction</h2>

        <button
          type="button"
          onClick={() => router.push("/transactions")}
          style={{
            padding: "8px 10px",
            borderRadius: 12,
            background: "transparent",
            border: "1px solid var(--border-default)",
            color: "var(--text-secondary)",
            fontWeight: 900,
          }}
        >
          Back
        </button>
      </div>

      <div style={{ display: "grid", gap: 12 }}>
        <SectionCard title="Type">
          <div style={{ display: "flex", gap: 10 }}>
            {(["expense", "income"] as CategoryType[]).map((t) => {
              const active = txType === t;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    setTxType(t);
                    form.setValue("categoryId", "", { shouldValidate: true });
                  }}
                  style={{
                    flex: 1,
                    height: 44,
                    borderRadius: 14,
                    border: active ? "2px solid var(--accent-primary)" : "1px solid var(--border-default)",
                    background: active ? "var(--accent-primary-soft)" : "var(--bg-surface-2)",
                    color: "var(--text-primary)",
                    fontWeight: 900,
                    textTransform: "capitalize",
                  }}
                >
                  {t}
                </button>
              );
            })}
          </div>
        </SectionCard>

        <SectionCard title="Date">
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={() => setOccurredYmd(todayYmd())}
              style={{
                borderRadius: 999,
                padding: "10px 12px",
                border: "1px solid var(--border-default)",
                background: occurredYmd === todayYmd() ? "var(--accent-primary-soft)" : "var(--bg-surface-2)",
                color: "var(--text-primary)",
                fontWeight: 900,
              }}
            >
              Today
            </button>

            <button
              type="button"
              onClick={() => setOccurredYmd(yesterdayYmd())}
              style={{
                borderRadius: 999,
                padding: "10px 12px",
                border: "1px solid var(--border-default)",
                background: occurredYmd === yesterdayYmd() ? "var(--accent-primary-soft)" : "var(--bg-surface-2)",
                color: "var(--text-primary)",
                fontWeight: 900,
              }}
            >
              Yesterday
            </button>

            <button
              type="button"
              onClick={() => setDatePickerOpen(true)}
              style={{
                marginLeft: "auto",
                borderRadius: 14,
                padding: "10px 12px",
                border: "1px solid var(--border-default)",
                background: "var(--bg-surface-2)",
                color: "var(--text-primary)",
                fontWeight: 900,
              }}
            >
              Pick date
            </button>
          </div>

          <div style={{ marginTop: 10, color: "var(--text-secondary)", fontWeight: 900 }}>
            Selected: <span style={{ color: "var(--text-primary)" }}>{occurredYmd}</span>
          </div>
        </SectionCard>

        <SectionCard title="Amount" subtitle={`Base: ${baseCurrency}`}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 120px", gap: 10, alignItems: "center" }}>
            <input
              inputMode="decimal"
              placeholder="0"
              style={{
                width: "100%",
                fontSize: 28,
                fontWeight: 900,
                borderRadius: "var(--radius-md)",
                padding: "12px 14px",
                textAlign: "center",
                background: "var(--bg-elevated)",
                border: "1px solid var(--input-border)",
                color: "var(--text-primary)",
              }}
              value={form.watch("amount")}
              onChange={(e) => form.setValue("amount", normalizeAmountInput(e.target.value), { shouldValidate: true })}
              onBlur={() => {
                const v = form.getValues("amount");
                if (v) form.setValue("amount", toTwoDecimalsString(v), { shouldValidate: true });
              }}
            />

            <CurrencySelect value={inputCurrency} onChange={setInputCurrency} />
          </div>

          <div style={{ marginTop: 8, color: "var(--text-muted)", fontSize: 12 }}>{fxHint}</div>

          <div style={{ marginTop: 6, color: "var(--text-secondary)", fontSize: 12 }}>
            Currently saved as:{" "}
            <span style={{ color: "var(--text-primary)", fontWeight: 900 }}>
              {tx.amount} {tx.currency}
            </span>{" "}
            (fx date {tx.fxDate}, rate {tx.fxRateToBase})
          </div>

          {form.formState.errors.amount?.message && (
            <div style={{ color: "#fecaca", marginTop: 10, fontSize: 13 }}>{form.formState.errors.amount.message}</div>
          )}
        </SectionCard>

        <SectionCard title="Category" subtitle={catsQ.isLoading ? "Loading…" : undefined}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(78px, 1fr))", gap: 10 }}>
            {categories.map((c) => {
              const selected = form.watch("categoryId") === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => form.setValue("categoryId", c.id, { shouldValidate: true })}
                  style={{
                    borderRadius: 14,
                    padding: "10px 8px",
                    border: selected ? "2px solid var(--accent-primary)" : "1px solid var(--border-default)",
                    background: selected ? "var(--accent-primary-soft)" : "var(--bg-surface-2)",
                    textAlign: "left",
                    minWidth: 0,
                  }}
                >
                  <div style={{ fontSize: 20 }}>{c.icon || "•"}</div>
                  <div
                    style={{
                      marginTop: 6,
                      fontSize: 12,
                      fontWeight: 900,
                      color: "var(--text-primary)",
                      lineHeight: 1.15,
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      maxWidth: "100%",
                    }}
                    title={c.name}
                  >
                    {c.name}
                  </div>
                </button>
              );
            })}
          </div>

          {form.formState.errors.categoryId?.message && (
            <div style={{ color: "#fecaca", marginTop: 10, fontSize: 13 }}>
              {form.formState.errors.categoryId.message}
            </div>
          )}
        </SectionCard>

        <SectionCard title="Payment method">
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {(["card", "cash", "transfer", "other"] as PaymentMethod[]).map((pm) => {
              const selected = form.watch("paymentMethod") === pm;
              return (
                <button
                  key={pm}
                  type="button"
                  onClick={() => form.setValue("paymentMethod", pm, { shouldValidate: true })}
                  style={{
                    borderRadius: 999,
                    padding: "10px 12px",
                    border: selected ? "2px solid var(--accent-primary)" : "1px solid var(--border-default)",
                    background: selected ? "var(--accent-primary-soft)" : "var(--bg-surface-2)",
                    fontWeight: 900,
                    color: "var(--text-primary)",
                    textTransform: "lowercase",
                  }}
                >
                  {pm}
                </button>
              );
            })}
          </div>
        </SectionCard>

        <SectionCard title="Note (optional)">
          <textarea
            placeholder="e.g. Coffee before work"
            style={{
              width: "100%",
              minHeight: 110,
              borderRadius: "var(--radius-md)",
              border: "1px solid var(--input-border)",
              padding: 12,
              resize: "vertical",
              fontSize: 14,
              background: "var(--bg-elevated)",
              color: "var(--text-primary)",
            }}
            value={form.watch("note") || ""}
            onChange={(e) => form.setValue("note", e.target.value, { shouldValidate: true })}
          />
        </SectionCard>

        <div style={{ display: "grid", gap: 10, paddingBottom: 12 }}>
          <button
            type="button"
            disabled={!canSave}
            onClick={async () => {
              const values = form.getValues();
              const parsed = FormSchema.safeParse(values);
              if (!parsed.success) {
                form.trigger();
                return;
              }

              try {
                await updateTx.mutateAsync({
                  type: txType,
                  amount: parsed.data.amount,
                  currency: inputCurrency.toUpperCase(),
                  occurredAt: ymdToIsoNoon(occurredYmd),
                  categoryId: parsed.data.categoryId,
                  paymentMethod: parsed.data.paymentMethod,
                  note: (parsed.data.note || "").trim() || null,
                });

                router.push("/transactions");
              } catch (e: any) {
                alert(e?.bodyText || e?.message || String(e));
              }
            }}
            style={{
              width: "100%",
              height: 52,
              borderRadius: 16,
              border: "1px solid var(--border-default)",
              fontWeight: 900,
              fontSize: 16,
              background: canSave ? "var(--accent-primary)" : "var(--bg-surface-2)",
              color: canSave ? "#02130f" : "var(--text-muted)",
            }}
          >
            {updateTx.isPending ? "Saving…" : "Save changes"}
          </button>

          <button
            type="button"
            onClick={() => setConfirmingDelete(true)}
            style={{
              width: "100%",
              height: 48,
              borderRadius: 16,
              border: "1px solid var(--border-default)",
              fontWeight: 900,
              fontSize: 15,
              background: "transparent",
              color: "var(--text-secondary)",
            }}
          >
            Delete transaction
          </button>
        </div>
      </div>

      <SingleDatePicker
        open={datePickerOpen}
        value={occurredYmd}
        onClose={() => setDatePickerOpen(false)}
        onApply={(ymd) => {
          setOccurredYmd(ymd);
          setDatePickerOpen(false);
        }}
      />

      <ConfirmModal
        open={confirmingDelete}
        title="Delete transaction?"
        description="This action can’t be undone."
        confirmText="Delete"
        cancelText="Cancel"
        destructive
        onCancel={() => setConfirmingDelete(false)}
        onConfirm={async () => {
          try {
            await apiJson<{ ok: true }>(`/transactions/${encodeURIComponent(id)}`, { method: "DELETE" });

            await qc.invalidateQueries({ queryKey: ["transactions"] });
            await qc.invalidateQueries({ queryKey: ["dashboard"] });
            await qc.invalidateQueries({ queryKey: ["stats"] });
            await qc.invalidateQueries({ queryKey: ["transaction", id] });

            setConfirmingDelete(false);
            router.push("/transactions");
          } catch (e: any) {
            alert(e?.bodyText || e?.message || String(e));
          }
        }}
      />
    </main>
  );
}
