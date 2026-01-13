"use client";

export function CurrencySelect(props: {
  value: string;
  onChange: (v: string) => void;
  options?: string[];
  disabled?: boolean;
}) {
  const opts = (props.options && props.options.length > 0)
    ? props.options
    : ['CZK' ,"UAH", "USD", "EUR", "PLN", "GBP"];

  return (
    <select
      value={props.value}
      disabled={props.disabled}
      onChange={(e) => props.onChange(e.target.value.toUpperCase())}
      style={{
        height: 36,
        padding: "0 12px",
        borderRadius: 14,
        border: "1px solid var(--border-default)",
        background: "var(--bg-surface)",
        color: "var(--text-primary)",
        fontWeight: 900,
        opacity: props.disabled ? 0.6 : 1,
      }}
    >
      {opts.map((c) => (
        <option key={c} value={c}>
          {c}
        </option>
      ))}
    </select>
  );
}
