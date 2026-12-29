import process from "node:process";
import test from "node:test";
import assert from "node:assert/strict";
import { invoiceDateRange } from "../src/utils/doctor/invoiceDateRange.js";

test("local invoice periods include early morning and use Monday through Sunday", () => {
  process.env.TZ = "Asia/Kolkata";
  const now = new Date("2026-01-04T20:30:00Z");
  assert.deepEqual(invoiceDateRange("today", now), {
    from_at: "2026-01-04T18:30:00.000Z", before_at: "2026-01-05T18:30:00.000Z",
  });
  assert.equal(invoiceDateRange("tomorrow", now).from_at, invoiceDateRange("today", now).before_at);
  assert.deepEqual(invoiceDateRange("thisWeek", new Date("2026-01-11T10:00:00Z")), {
    from_at: "2026-01-04T18:30:00.000Z", before_at: "2026-01-11T18:30:00.000Z",
  });
  assert.deepEqual(invoiceDateRange("", now), {});
});

test("local days may last 23 or 25 hours", () => {
  process.env.TZ = "America/New_York";
  for (const [date, hours] of [["2026-03-08", 23], ["2026-11-01", 25]]) {
    const range = invoiceDateRange("today", new Date(date + "T12:00:00Z"));
    assert.equal(Date.parse(range.before_at) - Date.parse(range.from_at), hours * 3600000);
  }
});
