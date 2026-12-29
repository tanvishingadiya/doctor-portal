const { body, matchedData, validationResult } = require("express-validator");

const kinds = ["availability", "recurring_availability", "block", "exception"];
const recurring = (_value, { req }) => req.body.kind === "recurring_availability";
const dated = (value, metadata) => !recurring(value, metadata);
const availability = (_value, { req }) => req.body.kind === "availability";
const exception = (_value, { req }) => req.body.kind === "exception";
const nonAvailability = (value, metadata) => !availability(value, metadata);

const datePattern = /^\d{4}-\d{2}-\d{2}$/;
const timePattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
const timestampPattern = /^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/;

const dateValue = (field) => body(field, "Enter a date in YYYY-MM-DD format").if(recurring)
  .isString().bail().matches(datePattern).bail().isISO8601({ strict: true });

const timestamp = (field) => body(field, "Enter an ISO timestamp with a UTC offset").if(dated)
  .isString().bail().matches(timestampPattern).bail().isISO8601({ strict: true })
  .bail().custom((value) => Number.isFinite(Date.parse(value)));

const integer = (field, min, condition) => body(field).if(condition)
  .custom((value) => Number.isInteger(value) && value >= min && value <= 2147483647)
  .withMessage(`Must be an integer between ${min} and 2147483647`);

const settings = (condition) => [
  integer("slot_duration_minutes", 1, condition),
  integer("buffer_minutes", 0, condition),
  integer("max_appointments", 1, condition),
  body("consultation_type").if(condition).isString().bail()
    .isIn(["video", "audio", "in_person"]),
];

const availabilitySettings = settings(availability);
const optionalSettings = settings(nonAvailability).map((chain) => chain.optional());

const ruleValidator = [
  body("kind").isString().bail().isIn(kinds),
  timestamp("start_at"),
  timestamp("end_at"),
  dateValue("start_date"),
  dateValue("end_date").optional({ values: "null" }),
  body("start_time").if(recurring).isString().bail().matches(timePattern),
  body("end_time").if(recurring).isString().bail().matches(timePattern),
  body("weekdays").if(recurring).custom((value) =>
    Array.isArray(value) && value.length > 0 &&
    new Set(value).size === value.length &&
    value.every((day) => Number.isInteger(day) && day >= 1 && day <= 7)
  ).withMessage("Provide distinct weekdays from 1 (Monday) through 7 (Sunday)"),
  body("time_zone").if(recurring).isString().bail().isLength({ max: 100 }).bail()
    .custom((value) => {
      new Intl.DateTimeFormat("en", { timeZone: value });
      return true;
    }).withMessage("Enter a valid time zone"),
  ...availabilitySettings,
  ...optionalSettings,
  body("override_type").if(exception).isString().bail()
    .isIn(["unavailable", "limited_slots", "custom_hours", "extra_availability"]),
  body("apply_to_recurring").if(exception).optional()
    .custom((value) => typeof value === "boolean").withMessage("Enter true or false"),
  body("reason").if((_value, { req }) => ["block", "exception"].includes(req.body.kind))
    .isString().bail().trim().isLength({ min: 1, max: 255 }),
  body("note").if(nonAvailability).optional().isString().bail().trim().isLength({ max: 2000 }),
];

const toMinutes = (time) => {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
};

const validateRule = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errors.array({ onlyFirstError: true }).map(({ path, msg }) => ({ field: path, message: msg })),
    });
  }

  const rule = matchedData(req, { locations: ["body"] });
  // A halted conditional chain can still contribute matched data. Keep only the fields for this kind.
  const settingsFields = ["slot_duration_minutes", "buffer_minutes", "max_appointments", "consultation_type"];
  const recurringFields = ["weekdays", "start_date", "end_date", "start_time", "end_time", "time_zone"];
  const datedFields = ["start_at", "end_at"];
  const fieldsByKind = {
    availability: datedFields,
    recurring_availability: [...recurringFields, "note"],
    block: [...datedFields, "reason", "note"],
    exception: [...datedFields, "reason", "note", "override_type", "apply_to_recurring"],
  };
  const fields = ["kind", ...settingsFields, ...fieldsByKind[rule.kind]];
  const data = Object.fromEntries(fields.filter((field) => rule[field] !== undefined)
    .map((field) => [field, rule[field]]));

  const repeats = data.kind === "recurring_availability";
  // matchedData omits optional nulls. Clearing the end date must update the stored series.
  if (repeats && req.body.end_date === null) data.end_date = null;
  if (repeats && data.end_date && data.end_date < data.start_date) {
    return res.status(400).json({ success: false, message: "End date must be on or after start date" });
  }

  const duration = repeats
    ? toMinutes(data.end_time) - toMinutes(data.start_time)
    : (Date.parse(data.end_at) - Date.parse(data.start_at)) / 60000;
  if (duration <= 0 || duration < (data.slot_duration_minutes ?? 0)) {
    return res.status(400).json({
      success: false,
      message: "End time must be later than start time and leave room for any configured slot",
    });
  }

  if (repeats) data.weekdays = [...data.weekdays].sort((a, b) => a - b);
  req.scheduleRule = data;
  return next();
};

module.exports = { ruleValidator, validateRule };
