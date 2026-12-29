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

const idParamValidator = [
  param("id").isInt({ min: 1 }).withMessage("ID must be a positive integer").toInt(),
];

const userIdParamValidator = [
  param("userId").isInt({ min: 1 }).withMessage("User ID must be a positive integer").toInt(),
];

const paginationQueryValidator = [
  query("page").optional().isInt({ min: 1 }).withMessage("Page must be >= 1").toInt(),
  query("limit").optional().isInt({ min: 1, max: 100 }).withMessage("Limit must be between 1 and 100").toInt(),
];

const blockUnblockValidator = [
  ...idParamValidator,
  body("action")
    .exists()
    .withMessage("Action is required")
    .bail()
    .isIn(["block", "unblock"])
    .withMessage("Action must be block or unblock"),
];

const blogStatusValidator = [
  ...idParamValidator,
  body("action")
    .exists()
    .withMessage("Action is required")
    .bail()
    .isIn(["approve", "reject", "block", "unblock"])
    .withMessage("Action must be approve, reject, block, or unblock"),
  body("rejection_reason").optional().isString().trim().isLength({ max: 1000 }),
];

const reportActionValidator = [
  ...idParamValidator,
  body("action")
    .exists()
    .withMessage("Action is required")
    .bail()
    .isIn(["block_content", "warn_user", "restrict_user", "ban_user", "dismiss"])
    .withMessage("Invalid report action"),
  body("reason").optional().isString().trim().isLength({ max: 1000 }),
];

const userModerateValidator = [
  ...userIdParamValidator,
  body("action")
    .exists()
    .withMessage("Action is required")
    .bail()
    .isIn(["warn", "restrict", "ban", "activate"])
    .withMessage("Action must be warn, restrict, ban, or activate"),
  body("reason").optional().isString().trim().isLength({ max: 1000 }),
];

module.exports = {
  validateRequest,
  idParamValidator,
  paginationQueryValidator,
  blockUnblockValidator,
  blogStatusValidator,
  reportActionValidator,
  userModerateValidator,
};
