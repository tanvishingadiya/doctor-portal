const { body, param, query, validationResult } = require("express-validator");

const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success: false, message: errors.array()[0].msg,
    errors: errors.array().map((e) => ({ field: e.path, message: e.msg })) });
  return next();
};
const idParam = [param("id").isInt({ min: 1 }).withMessage("ID must be a positive integer").toInt()];
const listQuery = [
  query("page").optional().isInt({ min: 1 }).withMessage("Page must be >= 1").toInt(),
  query("limit").optional().isInt({ min: 1, max: 100 }).withMessage("Limit must be between 1 and 100").toInt(),
  query("search").optional().isString().trim().isLength({ max: 200 }),
  query("verificationStatus").optional().isIn(["pending", "verified", "rejected"]),
  query("accountStatus").optional().isIn(["active", "pending", "rejected", "suspended", "inactive"]),
  query("expiryStatus").optional().isIn(["expired", "expiring_soon", "valid", "missing"]),
];
const consentQuery = [...listQuery,
  query("patientId").optional().isInt({ min: 1 }).toInt(),
  query("providerId").optional().isInt({ min: 1 }).toInt(),
  query("status").optional().isIn(["accepted", "declined", "withdrawn", "revoked"]),
  query("type").optional().isIn(["telemedicine", "terms", "privacy", "consultation"]),
];
const exportValidators = { validateRequest, idParam, listQuery, consentQuery };
module.exports = exportValidators;
