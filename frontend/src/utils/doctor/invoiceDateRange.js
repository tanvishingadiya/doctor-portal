// Compute each midnight separately so daylight saving changes are respected.
export function invoiceDateRange(period, now = new Date()) {
  if (!["today", "tomorrow", "thisWeek"].includes(period)) return {};
  const start = period === "thisWeek" ? -((now.getDay() + 6) % 7) : Number(period === "tomorrow");
  const midnight = offset =>
    new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset).toISOString();
  return { from_at: midnight(start), before_at: midnight(start + (period === "thisWeek" ? 7 : 1)) };
}
