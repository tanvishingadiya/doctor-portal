const { body, param, query, validationResult } = require("express-validator");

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

const patientIdParamValidator = [
  param("patientId")
    .isInt({ min: 1 })
    .withMessage("Patient ID must be a positive integer")
    .toInt(),
];

const listPatientsValidator = [
  query("status")
    .optional()
    .isIn(["active", "suspended", "inactive"])
    .withMessage("Invalid status filter"),
  query("page").optional().isInt({ min: 1 }).withMessage("Page must be >= 1").toInt(),
  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit must be between 1 and 100")
    .toInt(),
];

const createPatientValidator = [
  body("first_name")
    .trim()
    .notEmpty()
    .withMessage("First name is required")
    .isLength({ max: 100 }),
  body("last_name")
    .trim()
    .notEmpty()
    .withMessage("Last name is required")
    .isLength({ max: 100 }),
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Enter a valid email address")
    .isLength({ max: 255 }),
  body("phone")
    .trim()
    .notEmpty()
    .withMessage("Phone number is required")
    .matches(/^[0-9]{10,15}$/)
    .withMessage("Enter a valid phone number"),
  body("dob")
    .optional({ values: "falsy" })
    .isISO8601()
    .withMessage("Date of birth must be a valid date (YYYY-MM-DD)"),
  body("terms_accepted").optional().isBoolean().toBoolean(),
  body("privacy_accepted").optional().isBoolean().toBoolean(),
  body("telemedicine_consent").optional().isBoolean().toBoolean(),
];

const updatePatientValidator = [
  ...patientIdParamValidator,
  body("first_name")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("First name cannot be empty")
    .isLength({ max: 100 }),
  body("last_name")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Last name cannot be empty")
    .isLength({ max: 100 }),
  body("email")
    .optional()
    .trim()
    .isEmail()
    .withMessage("Enter a valid email address"),
  body("phone")
    .optional()
    .trim()
    .matches(/^[0-9]{10,15}$/)
    .withMessage("Enter a valid phone number"),
  body("dob")
    .optional({ values: "falsy" })
    .isISO8601()
    .withMessage("Date of birth must be a valid date (YYYY-MM-DD)"),
  body("terms_accepted").optional().isBoolean().toBoolean(),
  body("privacy_accepted").optional().isBoolean().toBoolean(),
  body("telemedicine_consent").optional().isBoolean().toBoolean(),
];

const updatePatientStatusValidator = [
  ...patientIdParamValidator,
  body("action")
    .optional()
    .isIn(["reset_access"])
    .withMessage("Action must be reset_access"),
  body("status")
    .optional()
    .isIn(["active", "suspended", "inactive"])
    .withMessage("Status must be active, suspended, or inactive"),
];

module.exports = {
  validateRequest,
  patientIdParamValidator,
  listPatientsValidator,
  createPatientValidator,
  updatePatientValidator,
  updatePatientStatusValidator,
};
