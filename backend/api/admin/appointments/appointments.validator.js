const { body, param, query, validationResult } = require("express-validator");

const APPOINTMENT_STATUSES = ["Upcoming", "Ongoing", "Completed", "Cancelled"];

const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formattedErrors = errors.array().map((err) => ({
      field: err.path,
      message: err.msg,
    }));
    return res.status(400).json({
      success: false,
      message: formattedErrors[0].message,
      errors: formattedErrors,
    });
  }
  return next();
};

const appointmentIdParamValidator = [
  param("id")
    .isInt({ min: 1 })
    .withMessage("Appointment ID must be a positive integer")
    .toInt(),
];

const listAppointmentsValidator = [
  query("status")
    .optional()
    .isIn(APPOINTMENT_STATUSES)
    .withMessage(`Status must be one of: ${APPOINTMENT_STATUSES.join(", ")}`),
  query("page").optional().isInt({ min: 1 }).withMessage("Page must be >= 1").toInt(),
  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit must be between 1 and 100")
    .toInt(),
];

const createAppointmentValidator = [
  body("patient_id")
    .isInt({ min: 1 })
    .withMessage("Valid patient_id is required")
    .toInt(),
  body("doc_id")
    .isInt({ min: 1 })
    .withMessage("Valid doc_id is required")
    .toInt(),
  body("consultation_type")
    .optional()
    .isString()
    .trim()
    .isLength({ max: 50 }),
  body("status")
    .optional()
    .isIn(APPOINTMENT_STATUSES)
    .withMessage(`Status must be one of: ${APPOINTMENT_STATUSES.join(", ")}`),
  body("scheduled_at").optional({ values: "falsy" }).isISO8601(),
  body("start_time").optional({ values: "falsy" }).isISO8601(),
  body("end_time").optional({ values: "falsy" }).isISO8601(),
  body("duration_minutes").optional({ values: "falsy" }).isInt({ min: 0 }).toInt(),
  body("technical_logs").optional().isArray().withMessage("technical_logs must be an array"),
];

const updateAppointmentValidator = [
  ...appointmentIdParamValidator,
  body("consultation_type").optional().isString().trim().isLength({ max: 50 }),
  body("status")
    .optional()
    .isIn(APPOINTMENT_STATUSES)
    .withMessage(`Status must be one of: ${APPOINTMENT_STATUSES.join(", ")}`),
  body("scheduled_at").optional({ values: "falsy" }).isISO8601(),
  body("start_time").optional({ values: "falsy" }).isISO8601(),
  body("end_time").optional({ values: "falsy" }).isISO8601(),
  body("duration_minutes").optional({ values: "falsy" }).isInt({ min: 0 }).toInt(),
  body("consent_status").optional().isString().trim().isLength({ max: 50 }),
  body("technical_logs").optional().isArray().withMessage("technical_logs must be an array"),
];

const cancelAppointmentValidator = [
  ...appointmentIdParamValidator,
  body("cancellation_reason")
    .exists()
    .withMessage("Cancellation reason is required")
    .bail()
    .isString()
    .trim()
    .notEmpty()
    .withMessage("Cancellation reason is required")
    .isLength({ max: 1000 })
    .withMessage("Cancellation reason must be 1000 characters or fewer"),
];

module.exports = {
  validateRequest,
  appointmentIdParamValidator,
  listAppointmentsValidator,
  createAppointmentValidator,
  updateAppointmentValidator,
  cancelAppointmentValidator,
};
