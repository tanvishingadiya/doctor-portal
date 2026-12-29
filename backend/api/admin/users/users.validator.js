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

const adminIdParamValidator = [
  param("id").isInt({ min: 1 }).withMessage("Admin ID must be a positive integer").toInt(),
];

const listAdminUsersValidator = [
  query("status").optional().isIn(["active", "inactive", "suspended"]).withMessage("Invalid status"),
  query("page").optional().isInt({ min: 1 }).withMessage("Page must be >= 1").toInt(),
  query("limit").optional().isInt({ min: 1, max: 100 }).withMessage("Limit must be between 1 and 100").toInt(),
];

const createAdminUserValidator = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Enter a valid email address")
    .isLength({ max: 255 }),
  body().custom((val) => {
    const hasFull = val.fullName || val.full_name;
    const hasFirst = val.first_name;
    if (!hasFull && !hasFirst) {
      throw new Error("Full name is required");
    }
    return true;
  }),
  body("role").optional().isString().trim().isLength({ max: 80 }),
  body("admin_role").optional().isString().trim().isLength({ max: 80 }),
  body("note").optional().isString().trim().isLength({ max: 1000 }),
  body("permissions").optional().isObject().withMessage("Permissions must be an object"),
];

const updatePermissionsValidator = [
  ...adminIdParamValidator,
  body("permissions").optional().isObject().withMessage("Permissions must be an object"),
  body("admin_role").optional().isString().trim().isLength({ max: 80 }),
  body("role").optional().isString().trim().isLength({ max: 80 }),
  body("note").optional({ values: "null" }).isString().trim().isLength({ max: 1000 }),
];

const updateStatusValidator = [
  ...adminIdParamValidator,
  body("action").optional().isIn(["activate", "deactivate"]).withMessage("Action must be activate or deactivate"),
  body("status").optional().isIn(["active", "inactive"]).withMessage("Status must be active or inactive"),
];

module.exports = {
  validateRequest,
  adminIdParamValidator,
  listAdminUsersValidator,
  createAdminUserValidator,
  updatePermissionsValidator,
  updateStatusValidator,
};
