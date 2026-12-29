const { query, validationResult } = require("express-validator");

const TIME_ZONE = "Asia/Kolkata";

const toLocalDate = (value) => {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;

  const date = new Date(value);
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(({ type, value: part }) => [type, part]));
  return `${values.year}-${values.month}-${values.day}`;
};

const analyticsRangeValidator = [
  query("from").optional().isISO8601({ strict: true, strictSeparator: true }).withMessage("from must be an ISO 8601 date or timestamp"),
  query("to").optional().isISO8601({ strict: true, strictSeparator: true }).withMessage("to must be an ISO 8601 date or timestamp"),
  query().custom((_, { req }) => {
    const { from, to } = req.query;
    if (Boolean(from) !== Boolean(to)) {
      throw new Error("from and to must be provided together");
    }
    if (!from || !to) return true;
    const fromDate = new Date(from);
    const toDate = new Date(to);
    if (Number.isNaN(fromDate.getTime()) || Number.isNaN(toDate.getTime())) {
      throw new Error("from must be earlier than or equal to to");
    }

    const normalizedFrom = toLocalDate(from);
    const normalizedTo = toLocalDate(to);
    const fromDay = Date.parse(`${normalizedFrom}T00:00:00.000Z`);
    const toDay = Date.parse(`${normalizedTo}T00:00:00.000Z`);
    if (fromDay > toDay) {
      throw new Error("from must be earlier than or equal to to");
    }

    const inclusiveDays = Math.floor((toDay - fromDay) / (24 * 60 * 60 * 1000)) + 1;
    if (inclusiveDays > 366) {
      throw new Error("Date range cannot exceed 366 days");
    }

    req.dashboardDateRange = {
      from: normalizedFrom,
      to: normalizedTo,
      timeZone: TIME_ZONE,
    };
    return true;
  }),
];

const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formattedErrors = errors.array().map((error) => ({
      field: error.path || "dateRange",
      message: error.msg,
    }));
    return res.status(400).json({
      success: false,
      message: formattedErrors[0].message,
      errors: formattedErrors,
    });
  }
  return next();
};

module.exports = { analyticsRangeValidator, validateRequest, toLocalDate };
