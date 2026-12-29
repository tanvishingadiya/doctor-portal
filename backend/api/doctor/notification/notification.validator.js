const { query, param, validationResult, matchedData } = require("express-validator");

const categories = ["Appointments", "Lobby", "Prescriptions", "Payments", "Alerts"];

const validate = (rules, locations = ["query"]) => [...rules, (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errors.array({ onlyFirstError: true }).map(({ path, msg }) => ({ field: path, message: msg })),
    });
  }
  req.notificationInput = matchedData(req, { locations });
  return next();
}];

const listValidator = validate([
  query("category").optional().isIn(categories).withMessage(`Category must be one of: ${categories.join(", ")}`),
  query("search").optional().trim().isLength({ max: 100 }).withMessage("Search must be 100 characters or fewer"),
  query("unread_only").optional().isBoolean().toBoolean(),
  query("page").optional().isInt({ min: 1, max: 100000 }).toInt(),
  query("page_size").optional().isInt({ min: 1, max: 100 }).toInt(),
]);

const idValidator = validate([
  param("notificationId").isInt({ min: 1 }).toInt().withMessage("Enter a valid notification ID"),
], ["params"]);

module.exports = { listValidator, idValidator };
