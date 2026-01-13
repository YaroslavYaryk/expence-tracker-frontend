"use client";

import { useEffect, useMemo, useState } from "react";
import { BottomSheet } from "@/components/ui/BottomSheet";

type Range = { from: string; to: string }; // YYYY-MM-DD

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

function isSameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function isBetweenInclusive(x: Date, a: Date, b: Date) {
  const t = x.getTime();
  const t1 = a.getTime();
  const t2 = b.getTime();
  const min = Math.min(t1, t2);
  const max = Math.max(t1, t2);
  return t >= min && t <= max;
}

// Monday-first week
function mondayFirstWeekdayIndex(d: Date) {
  // JS: 0=Sun..6=Sat -> convert to 0=Mon..6=Sun
  const js = d.getDay();
  return (js + 6) % 7;
}

function monthTitle(d: Date) {
  const y = d.getFullYear();
  const m = d.toLocaleString(undefined, { month: "long" });
  return `${m} ${y}`;
}

function todayYmd() {
  return ymdFromDate(new Date());
}

function daysAgoYmd(days: number) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return ymdFromDate(d);
}

function clampRange(from: string, to: string): Range {
  return to < from ? { from: to, to: from } : { from, to };
}

function dayLabelShort() {
  // Mon..Sun
  const base = new Date(2024, 0, 1); // Monday
  const labels: string[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    labels.push(d.toLocaleString(undefined, { weekday: "short" }));
  }
  return labels;
}

export function RangeDatePicker(props: {
  open: boolean;
  value: Range;
  onClose: () => void;
  onApply: (range: Range) => void;
}) {
  // draft values shown inside picker
  const [draftFrom, setDraftFrom] = useState<string>(props.value.from);
  const [draftTo, setDraftTo] = useState<string>(props.value.to);

  // phase: after selecting start, we wait for end
  const [selectingEnd, setSelectingEnd] = useState<boolean>(false);

  // month shown
  const [viewMonth, setViewMonth] = useState<Date>(() =>
    startOfMonth(parseYmd(props.value.to || props.value.from))
  );

  // Sync state whenever sheet is opened
  useEffect(() => {
    if (!props.open) return;

    setDraftFrom(props.value.from);
    setDraftTo(props.value.to);

    // When opened with a complete range -> next click should start a NEW range
    // So we are NOT selecting end yet.
    setSelectingEnd(false);

    const anchor = props.value.to || props.value.from || todayYmd();
    setViewMonth(startOfMonth(parseYmd(anchor)));
  }, [props.open, props.value.from, props.value.to]);

  // Safe parsing even if draftTo is empty during selection
  const fromDate = useMemo(() => parseYmd(draftFrom), [draftFrom]);
  const toDate = useMemo(() => (draftTo ? parseYmd(draftTo) : fromDate), [draftTo, fromDate]);

  const weekdays = useMemo(() => dayLabelShort(), []);

  const monthStart = useMemo(() => startOfMonth(viewMonth), [viewMonth]);
  const monthEnd = useMemo(() => endOfMonth(viewMonth), [viewMonth]);

  const daysGrid = useMemo(() => {
    const firstWeekday = mondayFirstWeekdayIndex(monthStart); // 0..6
    const totalDays = monthEnd.getDate();

    const cells: Array<{ date: Date; inMonth: boolean }> = [];

    // leading days
    for (let i = 0; i < firstWeekday; i++) {
      const d = new Date(monthStart);
      d.setDate(1 - (firstWeekday - i));
      cells.push({ date: d, inMonth: false });
    }

    // month days
    for (let day = 1; day <= totalDays; day++) {
      const d = new Date(viewMonth.getFullYear(), viewMonth.getMonth(), day);
      cells.push({ date: d, inMonth: true });
    }

    // trailing days to fill weeks
    while (cells.length % 7 !== 0) {
      const last = cells[cells.length - 1].date;
      const d = new Date(last);
      d.setDate(last.getDate() + 1);
      cells.push({ date: d, inMonth: false });
    }

    return cells;
  }, [monthStart, monthEnd, viewMonth]);

  function onSelectDay(ymd: string) {
    // If we are NOT currently picking end -> start a new range:
    // set from=clicked, clear to, then wait for end.
    if (!selectingEnd) {
      setDraftFrom(ymd);
      setDraftTo("");          // important: clear end
      setSelectingEnd(true);   // now next click should set end
      return;
    }

    // We ARE picking end -> set end and normalize order
    const normalized = clampRange(draftFrom, ymd);
    setDraftFrom(normalized.from);
    setDraftTo(normalized.to);
    setSelectingEnd(false);
  }

  const presets = [
    { label: "7 days", from: daysAgoYmd(6), to: todayYmd() },
    { label: "30 days", from: daysAgoYmd(29), to: todayYmd() },
    { label: "90 days", from: daysAgoYmd(89), to: todayYmd() },
  ] as const;

  const appliedLabel = draftTo ? `${draftFrom} → ${draftTo}` : `${draftFrom} → …`;

  // Visual range: if end not selected yet, highlight only start day
  const rangeEndDateForUi = draftTo ? toDate : fromDate;

  return (
    <BottomSheet
      open={props.open}
      title="Select date range"
      onClose={() => {
        props.onClose();
      }}
    >
      {/* Presets */}
      <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        {presets.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => {
              setDraftFrom(p.from);
              setDraftTo(p.to);
              setSelectingEnd(false);
              setViewMonth(startOfMonth(parseYmd(p.to)));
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

      {/* Month header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 10,
        }}
      >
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

        <div style={{ fontWeight: 900, color: "var(--text-primary)" }}>
          {monthTitle(viewMonth)}
        </div>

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

      {/* Weekdays */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(7, 1fr)",
          gap: 6,
          marginBottom: 6,
        }}
      >
        {weekdays.map((w) => (
          <div
            key={w}
            style={{
              textAlign: "center",
              color: "var(--text-muted)",
              fontSize: 12,
              fontWeight: 900,
            }}
          >
            {w}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 6 }}>
        {daysGrid.map(({ date, inMonth }) => {
          const ymd = ymdFromDate(date);

          const isStart = isSameDay(date, fromDate);
          const isEnd = draftTo ? isSameDay(date, toDate) : false;

          const inRange = isBetweenInclusive(date, fromDate, rangeEndDateForUi);

          const baseBg = inRange ? "var(--accent-primary-soft)" : "var(--bg-surface-2)";
          const borderColor = isStart || isEnd ? "var(--accent-primary)" : "var(--border-default)";
          const textColor = inMonth ? "var(--text-primary)" : "var(--text-muted)";

          return (
            <button
              key={ymd}
              type="button"
              onClick={() => onSelectDay(ymd)}
              style={{
                height: 42,
                borderRadius: 14,
                border: `1px solid ${borderColor}`,
                background: baseBg,
                color: textColor,
                fontWeight: isStart || isEnd ? 900 : 800,
              }}
            >
              {date.getDate()}
            </button>
          );
        })}
      </div>

      {/* Selected range */}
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
        Selected:{" "}
        <span style={{ color: "var(--text-primary)", fontWeight: 900 }}>
          {appliedLabel}
        </span>
        <div style={{ marginTop: 6, color: "var(--text-muted)", fontWeight: 700 }}>
          {selectingEnd ? "Select end date." : "Select start date."}
        </div>
      </div>

      {/* Actions */}
      <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
        <button
          type="button"
          onClick={() => props.onClose()}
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
          disabled={!draftFrom || !draftTo}
          onClick={() => {
            if (!draftFrom || !draftTo) return;
            const normalized = clampRange(draftFrom, draftTo);
            props.onApply(normalized);
          }}
          style={{
            flex: 1,
            height: 48,
            borderRadius: 16,
            border: "1px solid rgba(0,0,0,0.2)",
            background: draftFrom && draftTo ? "var(--accent-primary)" : "var(--bg-surface-2)",
            color: draftFrom && draftTo ? "#02130f" : "var(--text-muted)",
            fontWeight: 900,
          }}
        >
          Apply
        </button>
      </div>
    </BottomSheet>
  );
}
