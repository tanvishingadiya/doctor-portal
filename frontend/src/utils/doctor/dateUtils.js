/**
 * dateUtils.js  (Doctor portal helpers)
 * ---------------------------------------------------------------------------
 * Small, dependency-free date helpers used by the calendar of the Appointments
 * date filter.
 *
 * Conventions:
 *  - A "date" is always an ISO string without time: "YYYY-MM-DD".
 *  - Months are 1-12 (not 0-11) in every function of this file.
 *  - Dates are built from year / month / day numbers, never from a time
 *    string, so they never shift with the user's time zone.
 */

/* ------------------------------------------------------------------ */
/* Labels                                                               */
/* ------------------------------------------------------------------ */
export const MONTH_NAMES = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
];


/* ------------------------------------------------------------------ */
/* Building / checking dates                                            */
/* ------------------------------------------------------------------ */

/** 5 -> "05" */
export const pad = (value) => String(value).padStart(2, "0");

/** (2026, 2, 7) -> "2026-02-07" */
export const toISO = (year, month, day) =>
    `${String(year).padStart(4, "0")}-${pad(month)}-${pad(day)}`;

/** Number of days of a month, leap years included: (2024, 2) -> 29 */
export const getDaysInMonth = (year, month) => new Date(year, month, 0).getDate();

/** True only for real calendar dates (rejects 31/02, 29/02 in non-leap years...). */
export const isRealDate = (year, month, day) =>
    Number.isInteger(year) &&
    Number.isInteger(month) &&
    Number.isInteger(day) &&
    year >= 1000 &&
    year <= 9999 &&
    month >= 1 &&
    month <= 12 &&
    day >= 1 &&
    day <= getDaysInMonth(year, month);

/** "2026-02-27" -> { year: 2026, month: 2, day: 27 }, or null when invalid. */
export const parseISO = (iso) => {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso ?? "");
    if (!match) return null;

    const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
    return isRealDate(year, month, day) ? { year, month, day } : null;
};

/** Adds (or subtracts) days: ("2026-02-27", 1) -> "2026-02-28" */
export const addDays = (iso, amount) => {
    const { year, month, day } = parseISO(iso);
    const date = new Date(year, month - 1, day + amount);
    return toISO(date.getFullYear(), date.getMonth() + 1, date.getDate());
};

/** Day of the week of an ISO date: 0 = Sunday ... 6 = Saturday. */
export const getWeekday = (iso) => {
    const { year, month, day } = parseISO(iso);
    return new Date(year, month - 1, day).getDay();
};

/** Moves a { year, month } pair by a number of months (can be negative). */
export const shiftMonth = (year, month, amount) => {
    const total = year * 12 + (month - 1) + amount;
    return { year: Math.floor(total / 12), month: (total % 12) + 1 };
};

/** Comparable number for a month, so months can be compared with < and >. */
export const monthIndex = (year, month) => year * 12 + (month - 1);

/** ISO strings sort like dates, so plain string comparison is enough. */
export const isWithinRange = (iso, min, max) => iso >= min && iso <= max;

/** Keeps a date inside [min, max]. */
export const clampDate = (iso, min, max) => {
    if (iso < min) return min;
    if (iso > max) return max;
    return iso;
};

/* ------------------------------------------------------------------ */
/* Formatting                                                           */
/* ------------------------------------------------------------------ */

/** "2026-02-27" -> "27 Feb 2026" (shown on the dropdown button). */
export const formatLabel = (iso) => {
    const { year, month, day } = parseISO(iso);
    return new Date(year, month - 1, day).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
};

/** "2026-02-27" -> "Friday 27 February 2026" (read out by screen readers). */
export const formatLong = (iso) => {
    const { year, month, day } = parseISO(iso);
    return new Date(year, month - 1, day).toLocaleDateString("en-GB", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
    });
};
