const { body, param, query, validationResult } = require("express-validator");
const fs = require("fs/promises");
const path = require("path");
const { PROVIDER_UPLOAD_DIR } = require("../../../middleware/upload.middleware");

const cleanupRejectedUploads = async (files = {}) => {
  const root = path.resolve(PROVIDER_UPLOAD_DIR);
  const uploaded = Object.values(files).flatMap((items) =>
    Array.isArray(items) ? items : []
  );

  await Promise.all(uploaded.map(async (file) => {
    if (!file?.filename) return;
    const candidate = path.resolve(root, path.basename(file.filename));
    if (!candidate.startsWith(`${root}${path.sep}`)) return;
    try {
      await fs.unlink(candidate);
    } catch (error) {
      if (error.code !== "ENOENT") {
        console.error("Unable to remove invalid provider upload", {
          filename: path.basename(file.filename),
          code: error.code,
        });
      }
    }
  }));
};

const validateRequest = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    await cleanupRejectedUploads(req.files);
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

const docIdParamValidator = [
  param("docId")
    .isInt({ min: 1 })
    .withMessage("Provider ID must be a positive integer")
    .toInt(),
];

const listProvidersValidator = [
  query("status")
    .optional()
    .isIn(["pending", "approved", "active", "suspended", "rejected", "expiring", "inactive"])
    .withMessage("Invalid status filter"),
  query("page").optional().isInt({ min: 1 }).withMessage("Page must be >= 1").toInt(),
  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit must be between 1 and 100")
    .toInt(),
];

const createProviderValidator = [
  body("first_name")
    .trim()
    .notEmpty()
    .withMessage("First name is required")
    .isLength({ max: 100 })
    .withMessage("First name must be 100 characters or fewer"),
  body("last_name")
    .trim()
    .notEmpty()
    .withMessage("Last name is required")
    .isLength({ max: 100 })
    .withMessage("Last name must be 100 characters or fewer"),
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
  body("license_type")
    .optional({ values: "falsy" })
    .isString()
    .trim()
    .isLength({ max: 100 })
    .withMessage("License type must be 100 characters or fewer"),
  body("years_of_experience")
    .optional({ values: "falsy" })
    .isInt({ min: 0, max: 80 })
    .withMessage("Years of experience must be a valid integer"),
  body("consultation_fee")
    .optional({ values: "falsy" })
    .isFloat({ min: 0 })
    .withMessage("Consultation fee must be a positive number"),
  body("status")
    .optional()
    .isIn(["pending", "active"])
    .withMessage("Initial status must be pending or active"),
];

const updateProviderValidator = [
  ...docIdParamValidator,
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
  body("license_type")
    .optional({ values: "falsy" })
    .isString()
    .trim()
    .isLength({ max: 100 })
    .withMessage("License type must be 100 characters or fewer"),
  body("years_of_experience")
    .optional({ values: "falsy" })
    .isInt({ min: 0, max: 80 })
    .withMessage("Years of experience must be a valid integer"),
  body("consultation_fee")
    .optional({ values: "falsy" })
    .isFloat({ min: 0 })
    .withMessage("Consultation fee must be a positive number"),
];

const updateProviderStatusValidator = [
  ...docIdParamValidator,
  body("action")
    .optional()
    .isIn(["approve", "reject", "suspend", "reactivate"])
    .withMessage("Action must be approve, reject, suspend, or reactivate"),
  body("status")
    .optional()
    .isIn(["active", "rejected", "suspended", "pending"])
    .withMessage("Status must be active, rejected, suspended, or pending"),
  body("rejection_reason")
    .optional()
    .isString()
    .trim()
    .isLength({ max: 1000 })
    .withMessage("Rejection reason must be 1000 characters or fewer"),
];

module.exports = {
  validateRequest,
  docIdParamValidator,
  listProvidersValidator,
  createProviderValidator,
  updateProviderValidator,
  updateProviderStatusValidator,
};
