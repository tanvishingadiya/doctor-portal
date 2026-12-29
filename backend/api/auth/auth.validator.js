const { body, validationResult } = require("express-validator");

const registerValidator = [
  body("first_name")
    .exists()
    .withMessage("First name is required")
    .bail()
    .isString()
    .withMessage("First name must be a string")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("First name is required")
    .bail()
    .isLength({ max: 100 })
    .withMessage("First name must be 100 characters or fewer"),

  body("last_name")
    .exists()
    .withMessage("Last name is required")
    .bail()
    .isString()
    .withMessage("Last name must be a string")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Last name is required")
    .bail()
    .isLength({ max: 100 })
    .withMessage("Last name must be 100 characters or fewer"),

  body("phone")
    .exists()
    .withMessage("Phone number is required")
    .bail()
    .isString()
    .withMessage("Phone number must be a string")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Phone number is required")
    .bail()
    .matches(/^[0-9]{10,15}$/)
    .withMessage("Enter a valid phone number"),

  body("email")
    .exists()
    .withMessage("Email is required")
    .bail()
    .isString()
    .withMessage("Email must be a string")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .bail()
    .isEmail()
    .withMessage("Enter a valid email address")
    .bail()
    .isLength({ max: 255 })
    .withMessage("Email must be 255 characters or fewer")
    .normalizeEmail(),

  body("password")
    .exists()
    .withMessage("Password is required")
    .bail()
    .isString()
    .withMessage("Password must be a string")
    .bail()
    .notEmpty()
    .withMessage("Password is required")
    .bail()
    .isLength({ min: 8 })
    .withMessage("Password must contain at least 8 characters")
    .bail()
    .custom((value) => Buffer.byteLength(value, "utf8") <= 72)
    .withMessage("Password must be 72 bytes or fewer"),

  body("confirm_password")
    .exists()
    .withMessage("Password confirmation is required")
    .bail()
    .isString()
    .withMessage("Password confirmation must be a string")
    .bail()
    .notEmpty()
    .withMessage("Password confirmation is required")
    .bail()
    .custom((value, { req }) => value === req.body.password)
    .withMessage("Passwords do not match"),

  body("role_id")
    .exists()
    .withMessage("Role ID is required")
    .bail()
    .isInt({ min: 1 })
    .withMessage("Valid role ID is required")
    .toInt(),
];

const validateRequest = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const validationErrors = errors.array().map((error) => ({
      field: error.path,
      message: error.msg,
    }));

    console.warn(
      JSON.stringify({
        level: "warn",
        event: "validation.failed",
        module: "auth",
        fields: [...new Set(validationErrors.map((error) => error.field))],
      })
    );

    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: validationErrors,
    });
  }

  return next();
};

const loginValidator = [
  body("email")
    .exists()
    .withMessage("Email is required")
    .bail()
    .isString()
    .withMessage("Email must be a string")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .bail()
    .isEmail()
    .withMessage("Enter a valid email address")
    .normalizeEmail(),

  body("password")
    .exists()
    .withMessage("Password is required")
    .bail()
    .isString()
    .withMessage("Password must be a string")
    .bail()
    .notEmpty()
    .withMessage("Password is required"),
];

const emailField = () =>
  body("email")
    .exists()
    .withMessage("Email is required")
    .bail()
    .isString()
    .withMessage("Email must be a string")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .bail()
    .isEmail()
    .withMessage("Enter a valid email address")
    .normalizeEmail();

const otpField = () =>
  body("otp")
    .exists()
    .withMessage("OTP is required")
    .bail()
    .isString()
    .withMessage("OTP must be a string")
    .bail()
    .matches(/^\d{6}$/)
    .withMessage("OTP must contain exactly 6 digits");

const verifyEmailValidator = [emailField(), otpField()];
const resendVerificationValidator = [emailField()];
const forgotPasswordValidator = [emailField()];
const resetPasswordValidator = [
  emailField(),
  otpField(),
  body("new_password")
    .exists()
    .withMessage("New password is required")
    .bail()
    .isString()
    .withMessage("New password must be a string")
    .bail()
    .isLength({ min: 8 })
    .withMessage("New password must contain at least 8 characters")
    .bail()
    .custom((value) => Buffer.byteLength(value, "utf8") <= 72)
    .withMessage("New password must be 72 bytes or fewer"),
  body("confirm_password")
    .exists()
    .withMessage("Password confirmation is required")
    .bail()
    .isString()
    .withMessage("Password confirmation must be a string")
    .bail()
    .custom((value, { req }) => value === req.body.new_password)
    .withMessage("Passwords do not match"),
];

module.exports = {
  registerValidator,
  loginValidator,
  verifyEmailValidator,
  resendVerificationValidator,
  forgotPasswordValidator,
  resetPasswordValidator,
  validateRequest,
};
