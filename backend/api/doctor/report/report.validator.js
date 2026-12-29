const { query, validationResult } = require("express-validator");

const periodValidator = [
  query("period").optional().isIn(["weekly", "monthly", "yearly"]).withMessage("Period must be weekly, monthly, or yearly"),
  query("page").optional().isInt({ min: 1, max: 100000 }).toInt(),
  query("page_size").optional().isInt({ min: 1, max: 100 }).toInt(),
];

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Invalid report filter",
      errors: errors.array({ onlyFirstError: true }).map(({ path, msg }) => ({ field: path, message: msg })),
    });
  }
  return next();
};

module.exports = { periodValidator, validate };
