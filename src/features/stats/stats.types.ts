export type StatsPoint = {
  period: string;   // YYYY-MM-DD bucket
  income: string;
  expense: string;
  balance: string;
};

export type StatsTimeseriesResponse = {
  granularity: "day" | "week" | "month";
  from: string;
  to: string;
  points: StatsPoint[];
};
