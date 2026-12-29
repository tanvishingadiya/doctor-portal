const { param, query, validationResult } = require("express-validator");

const listRules = [
  query("page").optional().isInt({ min: 1 }).withMessage("page must be 1 or more").toInt(),
  query("limit").optional().isInt({ min: 1, max: 50 }).withMessage("limit must be between 1 and 50").toInt(),
  query("unreadOnly").optional().isBoolean().withMessage("unreadOnly must be boolean"),
];

const markReadRules = [
  param("id").isInt({ min: 1 }).withMessage("Invalid notification id"),
];

const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) return next();
  return res.status(400).json({
    success: false,
    message: errors.array()[0].msg,
    errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
  });
};

module.exports = { listRules, markReadRules, validateRequest };
