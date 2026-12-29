const TIME_ZONE = "Asia/Kolkata";
const EXPIRING_SOON_DAYS = 30;

const formatParts = (date, timeZone) => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day}`;
};

const normalizeCalendarDate = (value) => {
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null;
    // PostgreSQL DATE values may be parsed as either UTC midnight or local
    // midnight by the driver/runtime. Format in the product timezone to retain
    // the intended calendar day in both cases.
    return formatParts(value, TIME_ZONE);
  }

  if (typeof value !== "string") return null;
  const match = value.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;
  const [, year, month, day] = match;
  const parsed = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  if (
    parsed.getUTCFullYear() !== Number(year) ||
    parsed.getUTCMonth() + 1 !== Number(month) ||
    parsed.getUTCDate() !== Number(day)
  ) {
    return null;
  }
  return `${year}-${month}-${day}`;
};

const addCalendarDays = (date, days) => {
  const [year, month, day] = date.split("-").map(Number);
  const shifted = new Date(Date.UTC(year, month - 1, day));
  shifted.setUTCDate(shifted.getUTCDate() + days);
  return `${shifted.getUTCFullYear()}-${String(shifted.getUTCMonth() + 1).padStart(2, "0")}-${String(shifted.getUTCDate()).padStart(2, "0")}`;
};

const getLocalCalendarDate = (now = new Date(), timeZone = TIME_ZONE) =>
  formatParts(now, timeZone);

const classifyLicenseExpiry = (expiryDate, asOfDate = getLocalCalendarDate()) => {
  const expiry = normalizeCalendarDate(expiryDate);
  if (expiryDate === null || expiryDate === undefined || expiryDate === "") {
    return "missing";
  }
  if (!expiry) return "missing";

  const today = normalizeCalendarDate(asOfDate);
  if (!today) throw new TypeError("asOfDate must be a valid YYYY-MM-DD calendar date");
  if (expiry < today) return "expired";
  if (expiry <= addCalendarDays(today, EXPIRING_SOON_DAYS)) return "expiring_soon";
  return "valid";
};

const applyExpiringSoonFilter = (query, expiryColumn) => {
  if (!expiryColumn) throw new TypeError("expiryColumn is required");
  return query
    .whereNotNull(expiryColumn)
    .whereRaw(
      `?? BETWEEN (now() AT TIME ZONE '${TIME_ZONE}')::date AND (now() AT TIME ZONE '${TIME_ZONE}')::date + INTERVAL '${EXPIRING_SOON_DAYS} days'`,
      [expiryColumn]
    );
};

module.exports = {
  TIME_ZONE,
  EXPIRING_SOON_DAYS,
  getLocalCalendarDate,
  classifyLicenseExpiry,
  applyExpiringSoonFilter,
};
