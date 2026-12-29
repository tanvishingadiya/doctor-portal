const { param, query, validationResult } = require("express-validator");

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

const logIdParamValidator = [
  param("id")
    .isInt({ min: 1 })
    .withMessage("Log ID must be a positive integer")
    .toInt(),
];

const listLogsValidator = [
  query("category").optional().isString().trim().isLength({ max: 60 }),
  query("search").optional().isString().trim().isLength({ max: 120 }),
  query("page").optional().isInt({ min: 1 }).withMessage("Page must be >= 1").toInt(),
  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit must be between 1 and 100")
    .toInt(),
];

module.exports = {
  validateRequest,
  logIdParamValidator,
  listLogsValidator,
};
