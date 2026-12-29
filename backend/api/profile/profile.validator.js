const { body, validationResult } = require("express-validator");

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

const updateProfileValidator = [
  body("first_name").optional().isString().trim().notEmpty().isLength({ max: 100 }),
  body("firstName").optional().isString().trim().notEmpty().isLength({ max: 100 }),
  body("last_name").optional().isString().trim().notEmpty().isLength({ max: 100 }),
  body("lastName").optional().isString().trim().notEmpty().isLength({ max: 100 }),
  body("email").optional().isString().trim().isEmail().withMessage("Enter a valid email address"),
  body("phone").optional().isString().trim().matches(/^[0-9]{10,15}$/).withMessage("Enter a valid phone number"),
  body("contactNumber").optional().isString().trim().matches(/^[0-9]{10,15}$/).withMessage("Enter a valid phone number"),
  body("country").optional({ values: "null" }).isString().trim().isLength({ max: 100 }),
  body("state").optional({ values: "null" }).isString().trim().isLength({ max: 100 }),
  body("city").optional({ values: "null" }).isString().trim().isLength({ max: 100 }),
  body("gender").optional({ values: "null" }).isString().trim().isLength({ max: 30 }),
];

module.exports = {
  validateRequest,
  updateProfileValidator,
};
