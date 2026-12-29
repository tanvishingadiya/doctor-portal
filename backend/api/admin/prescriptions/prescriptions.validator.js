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

const prescriptionIdParamValidator = [
  param("id")
    .isInt({ min: 1 })
    .withMessage("Prescription ID must be a positive integer")
    .toInt(),
];

const listPrescriptionsValidator = [
  query("status").optional().isString().trim().isLength({ max: 30 }),
  query("page").optional().isInt({ min: 1 }).withMessage("Page must be >= 1").toInt(),
  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit must be between 1 and 100")
    .toInt(),
];

const flagPrescriptionValidator = [
  ...prescriptionIdParamValidator,
  body("reason")
    .exists()
    .withMessage("Flag reason is required")
    .bail()
    .isString()
    .trim()
    .notEmpty()
    .withMessage("Flag reason is required")
    .isLength({ max: 1000 })
    .withMessage("Flag reason must be 1000 characters or fewer"),
];

module.exports = {
  validateRequest,
  prescriptionIdParamValidator,
  listPrescriptionsValidator,
  flagPrescriptionValidator,
};
