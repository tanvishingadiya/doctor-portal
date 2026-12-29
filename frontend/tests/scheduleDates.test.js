import test from "node:test";
import assert from "node:assert/strict";
import { dateKey, shiftDays } from "../src/utils/doctor/scheduleCalendar.js";
import {
  addAvailabilitySchema, validateAddException, validateAddNow, validateBlockTime,
} from "../src/formik/validationSchema/Schedule.validation.js";

test("Schedule forms accept today and future dates and reject earlier dates", () => {
  const now = new Date();
  for (const offset of [-35, -1, 0, 1]) {
    const date = dateKey(shiftDays(now, offset));
    const past = offset < 0;
    assert.equal(addAvailabilitySchema.fields.date.isValidSync(date), !past);
    assert.equal(Boolean(validateBlockTime({ date }).date), past);
    assert.equal(Boolean(validateAddException({ date }).date), past);
    const errors = validateAddNow({ days: [1], startDate: date, endDate: date });
    assert.equal(Boolean(errors.startDate), past);
    assert.equal(Boolean(errors.endDate), past);
  }
});
