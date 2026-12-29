import { formatDate, formatTime, WEEK_DAYS } from "./scheduleFormat.js";

const pad = (value) => String(value).padStart(2, "0");
export const dateKey = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
export const shiftDays = (date, offset) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + offset);
export const mondayOf = (date) => shiftDays(date, -((date.getDay() + 6) % 7));

const timestampInZone = (date, time, zone) => {
  const target = Date.parse(`${date}T${time.slice(0, 5)}:00Z`);
  const formatter = new Intl.DateTimeFormat("en", { timeZone: zone, timeZoneName: "longOffset" });
  const offsetAt = (timestamp) => {
    const offset = formatter.formatToParts(timestamp).find(({ type }) => type === "timeZoneName").value;
    const [, sign, hours, minutes] = offset.match(/GMT([+-])(\d{2}):(\d{2})/) || [];
    return sign ? (sign === "-" ? -1 : 1) * (Number(hours) * 60 + Number(minutes)) * 60000 : 0;
  };
  return target - offsetAt(target - offsetAt(target));
};

const windowsOnDay = (rule, dayStart, dayEnd) => {
  if (rule.kind !== "recurring_availability") return [[Date.parse(rule.start_at), Date.parse(rule.end_at)]];
  const calendar = new Intl.DateTimeFormat("sv-SE", {
    timeZone: rule.time_zone, year: "numeric", month: "2-digit", day: "2-digit",
  });
  const dates = new Set([calendar.format(dayStart), calendar.format(dayEnd - 1)]);
  return [...dates].filter((date) => {
    const weekday = new Date(`${date}T00:00:00Z`).getUTCDay() || 7;
    return date >= rule.start_date && (!rule.end_date || date <= rule.end_date) && rule.weekdays.includes(weekday);
  }).map((date) => [
    timestampInZone(date, rule.start_time, rule.time_zone),
    timestampInZone(date, rule.end_time, rule.time_zone),
  ]);
};

const labels = { availability: "Available", recurring_availability: "Recurring availability", block: "Blocked" };
const overrideLabel = (value) => value.replaceAll("_", " ").replace(/^./, (letter) => letter.toUpperCase());
const clock = (timestamp) => {
  const date = new Date(timestamp);
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

// Resolve only the displayed intervals. Keep the original rules for the rule lists.
const priority = (rule) => {
  if (rule.kind === "block") return 5;
  if (rule.override_type === "unavailable") return 4;
  if (rule.kind === "exception") return 3;
  return rule.kind === "availability" ? 2 : 1;
};

const resolveWindows = (windows) => {
  const edges = [...new Set(windows.flatMap(({ start, end }) => [start, end]))]
    .sort((a, b) => a - b);
  // Higher IDs win ties, independently of the order returned by the API.
  windows.sort((a, b) => priority(b.rule) - priority(a.rule) || b.rule.id - a.rule.id);
  const result = [];
  for (let i = 1; i < edges.length; i++) {
    const start = edges[i - 1];
    const end = edges[i];
    const active = windows.filter((window) => window.start <= start && window.end >= end);
    const recurringOnly = active.some(({ rule }) => rule.kind === "recurring_availability")
      && !active.some(({ rule }) => rule.kind === "availability");
    const winner = active.find(({ rule }) =>
      !(recurringOnly && rule.kind === "exception" && rule.apply_to_recurring === false));
    if (!winner) continue;
    const previous = result.at(-1);
    if (previous?.rule === winner.rule && previous.end === start) previous.end = end;
    else result.push({ rule: winner.rule, start, end });
  }
  return result;
};

export const rulesForDay = (rules, date) => {
  const dayStart = +shiftDays(date, 0);
  const dayEnd = +shiftDays(date, 1);
  const windows = rules.flatMap((rule) => windowsOnDay(rule, dayStart, dayEnd)
    .filter(([start, end]) => start < dayEnd && end > dayStart && start < end)
    .map(([start, end]) => ({ rule, start: Math.max(dayStart, start), end: Math.min(dayEnd, end) })));
  return resolveWindows(windows).map(({ rule, start, end }) => {
      const startClock = clock(Math.max(dayStart, start));
      const endClock = end >= dayEnd ? "24:00" : clock(end);
      const type = rule.kind === "block" || rule.override_type === "unavailable"
        ? "blocked" : rule.kind === "exception" ? "exception" : "available";
      return {
        id: `${rule.id}-${start}`, range: `${startClock}-${endClock}`,
        start: formatTime(startClock), end: formatTime(endClock === "24:00" ? "00:00" : endClock),
        status: labels[rule.kind] || overrideLabel(rule.override_type),
        type, description: rule.reason || rule.note || "",
        stats: [rule.slot_duration_minutes && `${rule.slot_duration_minutes} min slots`,
          rule.max_appointments && `Up to ${rule.max_appointments} appointments`].filter(Boolean),
      };
    });
};

export const scheduleListRows = (rules) => ({
  exceptions: rules.filter(({ kind }) => kind === "exception").map((rule) => [
    formatDate(dateKey(new Date(rule.start_at))), `${overrideLabel(rule.override_type)} · ${rule.reason}`,
  ]),
  recurring: rules.filter(({ kind }) => kind === "recurring_availability").map((rule) => [
    rule.weekdays.map((day) => WEEK_DAYS[day - 1]).join(", "),
    `${formatTime(rule.start_time)} – ${formatTime(rule.end_time)} · ${rule.time_zone}`,
  ]),
});
