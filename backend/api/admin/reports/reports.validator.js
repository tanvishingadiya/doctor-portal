const { query, validationResult } = require("express-validator");

const TIME_ZONE = "Asia/Kolkata";

const toLocalDate = (value) => {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;

  const normalizedValue = /[+-]\d{2}$/.test(value)
    ? `${value}:00`
    : value;
  const date = new Date(normalizedValue);
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const values = Object.fromEntries(
    parts.map(({ type, value: part }) => [type, part])
  );
  return `${values.year}-${values.month}-${values.day}`;
};

const hasExplicitTimeZone = (value) =>
  /^\d{4}-\d{2}-\d{2}$/.test(value) || /(?:z|[+-]\d{2}(?::?\d{2})?)$/i.test(value);

const analyticsRangeValidator = [
  query("from")
    .optional()
    .isISO8601({ strict: true, strictSeparator: true })
    .withMessage("from must be an ISO 8601 date or timestamp")
    .bail()
    .custom(hasExplicitTimeZone)
    .withMessage("from timestamps must include Z or a UTC offset"),
  query("to")
    .optional()
    .isISO8601({ strict: true, strictSeparator: true })
    .withMessage("to must be an ISO 8601 date or timestamp")
    .bail()
    .custom(hasExplicitTimeZone)
    .withMessage("to timestamps must include Z or a UTC offset"),
  query().custom((_, { req }) => {
    const { from, to } = req.query;
    if (Boolean(from) !== Boolean(to)) {
      throw new Error("from and to must be provided together");
    }
    if (!from || !to) return true;
    if (typeof from !== "string" || typeof to !== "string") {
      throw new Error("from and to must each contain one date or timestamp");
    }

    const normalizedFrom = toLocalDate(from);
    const normalizedTo = toLocalDate(to);
    const fromDay = Date.parse(`${normalizedFrom}T00:00:00.000Z`);
    const toDay = Date.parse(`${normalizedTo}T00:00:00.000Z`);
    if (Number.isNaN(fromDay) || Number.isNaN(toDay) || fromDay > toDay) {
      throw new Error("from must be earlier than or equal to to");
    }

    const inclusiveDays = Math.floor((toDay - fromDay) / 86400000) + 1;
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

module.exports = {
  analyticsRangeValidator,
  validateRequest,
  toLocalDate,
  hasExplicitTimeZone,
};
