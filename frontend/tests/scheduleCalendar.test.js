import test from "node:test";
import assert from "node:assert/strict";
import { rulesForDay } from "../src/utils/doctor/scheduleCalendar.js";

const day = new Date(2026, 0, 5);
const rule = (id, start, end, kind = "availability") => ({
  id, kind, start_at: "2026-01-05T" + start, end_at: "2026-01-05T" + end,
});
const ranges = (rules) => rulesForDay(rules, day).map(row => [row.range, row.type]);

test("blocks split overlapping availability regardless of input order", () => {
  const rules = [rule(1, "10:00", "13:00"), rule(2, "12:00", "15:00"),
    rule(3, "12:30", "13:30", "block")];
  assert.deepEqual(ranges(rules), [
    ["10:00-12:00", "available"], ["12:00-12:30", "available"],
    ["12:30-13:30", "blocked"], ["13:30-15:00", "available"],
  ]);
  assert.deepEqual(ranges(rules), ranges([...rules].reverse()));
});

test("recurring exception respects the checkbox", () => {
  const weekly = { id: 1, kind: "recurring_availability", weekdays: [1],
    time_zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    start_date: "2026-01-01", start_time: "09:00", end_time: "12:00" };
  const exception = { ...rule(2, "10:00", "11:00", "exception"),
    override_type: "unavailable", apply_to_recurring: false };
  assert.deepEqual(ranges([weekly, exception]), [["09:00-12:00", "available"]]);
  assert.deepEqual(ranges([weekly, { ...exception, apply_to_recurring: true }]), [
    ["09:00-10:00", "available"], ["10:00-11:00", "blocked"], ["11:00-12:00", "available"],
  ]);
});

test("adjacent windows, gaps and midnight clipping", () => {
  assert.deepEqual(ranges([rule(1, "09:00", "10:00"), rule(2, "10:00", "11:00", "block"),
    { ...rule(3, "23:00", "23:30"), end_at: "2026-01-06T01:00" }]), [
    ["09:00-10:00", "available"], ["10:00-11:00", "blocked"], ["23:00-24:00", "available"],
  ]);
});
