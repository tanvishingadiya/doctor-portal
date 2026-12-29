const { body, param, query, validationResult } = require("express-validator");

const listValidator = [
  query("search").optional().isString().bail().trim().isLength({ max: 150 }),
  query("page").optional().isString().bail().isInt({ min: 1, max: 1000000 }).bail().toInt(),
  query("limit").optional().isString().bail().isInt({ min: 1, max: 100 }).bail().toInt(),
  query("allergy").optional().isIn(["all", "allergies", "none"]),
];

const patientIdValidator = [
  param("patientId").isInt({ min: 1, max: 2147483647 }).bail().toInt(),
];

const patientNoteValidator = [
  body("note").isString().bail().trim().isLength({ min: 1, max: 500 }).withMessage("Note must contain 1 to 500 characters"),
];

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) return next();

  return res.status(400).json({
    success: false,
    message: "Invalid patient request",
    errors: errors.array({ onlyFirstError: true }).map(({ path, msg }) => ({
      field: path, message: msg,
    })),
  });
};

module.exports = { listValidator, patientIdValidator, patientNoteValidator, validate };
