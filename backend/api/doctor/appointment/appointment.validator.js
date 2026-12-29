const { body, param, query, matchedData, validationResult } = require("express-validator");

// Date.prototype.toISOString() includes fractional seconds (for example,
// 2026-12-31T04:00:00.000Z). Accept those valid ISO timestamps as well as
// timestamps without fractional seconds.
const timestampPattern = /^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,9})?)?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/;
const types = ["video", "audio", "chat"];
const statuses = ["pending", "needs_info", "confirmed", "rejected", "waiting", "in_progress", "completed", "cancelled", "no_show"];

const appointmentId = param("appointmentId")
  .isString()
  .bail()
  .matches(/^(?:APT-)?0*[1-9]\d*$/i)
  .withMessage("Enter a valid appointment ID");

const scheduledAt = (field = "scheduled_at") =>
  body(field)
    .isString()
    .bail()
    .matches(timestampPattern)
    .withMessage("Use an ISO timestamp with a UTC offset")
    .bail()
    .isISO8601({ strict: true })
    .bail()
    .custom((value) => Number.isFinite(Date.parse(value)))
    .withMessage("Enter a valid appointment date and time");

const validate = (locations) => (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errors.array({ onlyFirstError: true }).map(({ path, msg }) => ({ field: path, message: msg })),
    });
  }
  req.appointmentInput = matchedData(req, { locations });
  return next();
};

const listValidator = [
  query("tab").optional().isIn(["requests", "upcoming", "past"]).withMessage("Tab must be requests, upcoming, or past"),
  query("date").optional().isIn(["all", "today", "tomorrow", "custom"]).withMessage("Date filter must be all, today, tomorrow, or custom")
    .bail().custom((value, { req }) => value !== "custom" || Boolean(req.query.scheduled_date))
    .withMessage("scheduled_date is required for a custom date filter"),
  query("scheduled_date").optional().isISO8601({ strict: true }).withMessage("Use YYYY-MM-DD for scheduled_date"),
  query("status").optional().isIn(statuses).withMessage("Unknown appointment status"),
  query("consultation_type").optional().isIn(types).withMessage("Unknown consultation type"),
  query("search").optional().trim().isLength({ max: 100 }).withMessage("Search must be 100 characters or fewer"),
  query("page").optional().isInt({ min: 1, max: 100000 }).toInt(),
  query("page_size").optional().isInt({ min: 1, max: 100 }).toInt(),
  query("order").optional().isIn(["asc", "desc"]),
];

const rejectValidator = [
  appointmentId,
  body("reason").isString().bail().trim().isLength({ min: 1, max: 255 }).withMessage("A rejection reason is required"),
  body("notes").optional({ values: "falsy" }).isString().bail().trim().isLength({ max: 2000 }).withMessage("Notes must be 2,000 characters or fewer"),
];

const cancelValidator = [
  appointmentId,
  body("reason").optional({ values: "falsy" }).isString().bail().trim().isLength({ max: 255 }),
  body("notes").optional({ values: "falsy" }).isString().bail().trim().isLength({ max: 2000 }),
];

const messageValidator = [
  appointmentId,
  body("message").isString().bail().trim().isLength({ min: 1, max: 2000 }).withMessage("Message must contain 1 to 2,000 characters"),
];

const rescheduleValidator = [appointmentId, scheduledAt()];
const idValidator = [appointmentId];

module.exports = {
  validate,
  listValidator,
  rejectValidator,
  cancelValidator,
  messageValidator,
  rescheduleValidator,
  idValidator,
};
