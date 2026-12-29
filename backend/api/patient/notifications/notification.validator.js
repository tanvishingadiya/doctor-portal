// Query validation for GET /api/notifications
const { query, validationResult } = require("express-validator");

const ALLOWED_TYPES = [
  "all",
  "appointment",
  "appointments",
  "message",
  "messages",
  "record",
  "records",
  "payment",
  "payments",
  "system",
];

const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  return next();
};

const listNotificationsValidator = [
  query("type")
    .optional()
    .trim()
    .toLowerCase()
    .isIn(ALLOWED_TYPES)
    .withMessage(
      "Invalid notification type. Allowed: all, appointment, message, record, payment, system"
    ),
  query("category")
    .optional()
    .trim()
    .toLowerCase()
    .isIn(ALLOWED_TYPES)
    .withMessage(
      "Invalid notification category. Allowed: all, appointments, messages, records, payments, system"
    ),
  query("unread")
    .optional()
    .isBoolean()
    .withMessage("unread must be true or false"),
  query("search")
    .optional()
    .isString()
    .trim()
    .isLength({ max: 150 })
    .withMessage("search must not exceed 150 characters"),
  query("q")
    .optional()
    .isString()
    .trim()
    .isLength({ max: 150 })
    .withMessage("q must not exceed 150 characters"),
];

module.exports = {
  validateRequest,
  listNotificationsValidator,
};
