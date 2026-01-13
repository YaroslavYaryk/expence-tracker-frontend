export function toNumber(amountStr: string): number {
  const n = Number(String(amountStr ?? "").replace(",", "."));
  return Number.isFinite(n) ? n : 0;
}

/**
 * Converts base amount to display amount using base->display rate.
 * If rate is missing/invalid, returns base amount unchanged.
 */
export function convertAmount(amountInBase: number, rateBaseToDisplay: number): number {
  if (!Number.isFinite(rateBaseToDisplay) || rateBaseToDisplay <= 0) return amountInBase;
  return amountInBase * rateBaseToDisplay;
}

/**
 * Formats number as currency. Uses Intl and current locale.
 */
export function formatMoney(amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    // fallback (if currency code is unknown)
    return `${amount.toFixed(2)} ${currency}`;
  }
}

/**
 * Convenience: parse string (like "123.45") -> number -> convert -> format
 */
export function formatConvertedMoney(params: {
  amountStrBase: string;       // e.g. "123.45" in base currency
  baseToDisplayRate: number;   // base -> display
  displayCurrency: string;     // e.g. "USD"
}): string {
  const base = toNumber(params.amountStrBase);
  const converted = convertAmount(base, params.baseToDisplayRate);
  return formatMoney(converted, params.displayCurrency);
}
