"use client";

import { useEffect, useMemo, useState } from "react";
import { BottomSheet } from "@/components/ui/BottomSheet";

function pad2(n: number) {
  return String(n).padStart(2, "0");
}

function ymdFromDate(d: Date): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

function parseYmd(ymd: string): Date {
  const [y, m, d] = ymd.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

function addMonths(d: Date, delta: number): Date {
  return new Date(d.getFullYear(), d.getMonth() + delta, 1);
}

function startOfMonth(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

function endOfMonth(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth() + 1, 0);
}

// Monday-first week
function mondayFirstWeekdayIndex(d: Date) {
  const js = d.getDay(); // 0=Sun..6=Sat
  return (js + 6) % 7;   // 0=Mon..6=Sun
}

function monthTitle(d: Date) {
  const y = d.getFullYear();
  const m = d.toLocaleString(undefined, { month: "long" });
  return `${m} ${y}`;
}

function dayLabelShort() {
  const base = new Date(2024, 0, 1); // Monday
  const labels: string[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    labels.push(d.toLocaleString(undefined, { weekday: "short" }));
  }
  return labels;
}

function isSameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function todayYmd() {
  return ymdFromDate(new Date());
}

function yesterdayYmd() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return ymdFromDate(d);
}

export function SingleDatePicker(props: {
  open: boolean;
  value: string; // YYYY-MM-DD
  onClose: () => void;
  onApply: (ymd: string) => void;
}) {
  const [draft, setDraft] = useState<string>(props.value);
  const [viewMonth, setViewMonth] = useState<Date>(() => startOfMonth(parseYmd(props.value)));

  useEffect(() => {
    if (!props.open) return;
    setDraft(props.value);
    setViewMonth(startOfMonth(parseYmd(props.value)));
  }, [props.open, props.value]);

  const weekdays = useMemo(() => dayLabelShort(), []);
  const monthStart = useMemo(() => startOfMonth(viewMonth), [viewMonth]);
  const monthEnd = useMemo(() => endOfMonth(viewMonth), [viewMonth]);

  const draftDate = useMemo(() => parseYmd(draft), [draft]);
  const daysGrid = useMemo(() => {
    const firstWeekday = mondayFirstWeekdayIndex(monthStart);
    const totalDays = monthEnd.getDate();

    const cells: Array<{ date: Date; inMonth: boolean }> = [];

    for (let i = 0; i < firstWeekday; i++) {
      const d = new Date(monthStart);
      d.setDate(1 - (firstWeekday - i));
      cells.push({ date: d, inMonth: false });
    }

    for (let day = 1; day <= totalDays; day++) {
      const d = new Date(viewMonth.getFullYear(), viewMonth.getMonth(), day);
      cells.push({ date: d, inMonth: true });
    }

    while (cells.length % 7 !== 0) {
      const last = cells[cells.length - 1].date;
      const d = new Date(last);
      d.setDate(last.getDate() + 1);
      cells.push({ date: d, inMonth: false });
    }

    return cells;
  }, [monthStart, monthEnd, viewMonth]);

  const presets = [
    { label: "Today", value: todayYmd() },
    { label: "Yesterday", value: yesterdayYmd() },
  ] as const;

  return (
    <BottomSheet
      open={props.open}
      title="Select date"
      onClose={props.onClose}
    >
      <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        {presets.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => {
              setDraft(p.value);
              setViewMonth(startOfMonth(parseYmd(p.value)));
            }}
            style={{
              flex: 1,
              height: 42,
              borderRadius: 14,
              border: "1px solid var(--border-default)",
              background: "var(--bg-surface-2)",
              color: "var(--text-primary)",
              fontWeight: 900,
              fontSize: 12,
            }}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
        <button
          type="button"
          onClick={() => setViewMonth((m) => addMonths(m, -1))}
          style={{
            width: 44,
            height: 40,
            borderRadius: 12,
            border: "1px solid var(--border-default)",
            background: "var(--bg-surface-2)",
            color: "var(--text-primary)",
            fontWeight: 900,
          }}
        >
          ‹
        </button>

        <div style={{ fontWeight: 900, color: "var(--text-primary)" }}>{monthTitle(viewMonth)}</div>

        <button
          type="button"
          onClick={() => setViewMonth((m) => addMonths(m, 1))}
          style={{
            width: 44,
            height: 40,
            borderRadius: 12,
            border: "1px solid var(--border-default)",
            background: "var(--bg-surface-2)",
            color: "var(--text-primary)",
            fontWeight: 900,
          }}
        >
          ›
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 6, marginBottom: 6 }}>
        {weekdays.map((w) => (
          <div key={w} style={{ textAlign: "center", color: "var(--text-muted)", fontSize: 12, fontWeight: 900 }}>
            {w}
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 6 }}>
        {daysGrid.map(({ date, inMonth }) => {
          const ymd = ymdFromDate(date);
          const selected = isSameDay(date, draftDate);

          return (
            <button
              key={ymd}
              type="button"
              onClick={() => setDraft(ymd)}
              style={{
                height: 42,
                borderRadius: 14,
                border: `1px solid ${selected ? "var(--accent-primary)" : "var(--border-default)"}`,
                background: selected ? "var(--accent-primary-soft)" : "var(--bg-surface-2)",
                color: inMonth ? "var(--text-primary)" : "var(--text-muted)",
                fontWeight: selected ? 900 : 800,
              }}
            >
              {date.getDate()}
            </button>
          );
        })}
      </div>

      <div
        style={{
          marginTop: 12,
          background: "var(--bg-elevated)",
          border: "1px solid var(--border-default)",
          borderRadius: 16,
          padding: 12,
          color: "var(--text-secondary)",
          fontSize: 12,
          fontWeight: 800,
        }}
      >
        Selected: <span style={{ color: "var(--text-primary)", fontWeight: 900 }}>{draft}</span>
      </div>

      <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
        <button
          type="button"
          onClick={props.onClose}
          style={{
            flex: 1,
            height: 48,
            borderRadius: 16,
            border: "1px solid var(--border-default)",
            background: "transparent",
            color: "var(--text-secondary)",
            fontWeight: 900,
          }}
        >
          Cancel
        </button>

        <button
          type="button"
          onClick={() => props.onApply(draft)}
          style={{
            flex: 1,
            height: 48,
            borderRadius: 16,
            border: "1px solid rgba(0,0,0,0.2)",
            background: "var(--accent-primary)",
            color: "#02130f",
            fontWeight: 900,
          }}
        >
          Apply
        </button>
      </div>
    </BottomSheet>
  );
}
