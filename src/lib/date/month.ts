export function formatMonthYYYYMM(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

export function addMonths(month: string, delta: number): string {
  const [y, m] = month.split("-").map((x) => Number(x));
  const date = new Date(y, m - 1 + delta, 1);
  return formatMonthYYYYMM(date);
}

export function monthLabel(month: string): string {
  // simple label; later you can localize
  const [y, m] = month.split("-");
  return `${y}-${m}`;
}
