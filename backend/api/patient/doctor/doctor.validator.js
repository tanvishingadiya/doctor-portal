const {
  query,
  param,
  validationResult
} = require("express-validator");


// 1. Validate doctor list, search and filters
const getDoctorsValidator = [

  // Search by name, specialty or symptoms
  query("search")
    .optional()
    .isString()
    .withMessage("Search must be a string")
    .bail()
    .trim()
    .isLength({ max: 150 })
    .withMessage("Search cannot exceed 150 characters"),


  // Availability filter
  query("availability")
    .optional()
    .isString()
    .withMessage("Availability must be a string")
    .bail()
    .trim()
    .toLowerCase()
    .isIn(["online", "offline"])
    .withMessage("Availability must be online or offline"),


  // Location filter
  query("location")
    .optional()
    .isString()
    .withMessage("Location must be a string")
    .bail()
    .trim()
    .isLength({ min: 1, max: 150 })
    .withMessage("Invalid location"),


  // Specialty filter
  query("specialty")
    .optional()
    .isString()
    .withMessage("Specialty must be a string")
    .bail()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage("Invalid specialty"),


  // Language filter
  query("language")
    .optional()
    .isString()
    .withMessage("Language must be a string")
    .bail()
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage("Invalid language"),


  // Consultation type filter
  query("consultation")
    .optional()
    .isString()
    .withMessage("Consultation must be a string")
    .bail()
    .trim()
    .toLowerCase()
    .isIn(["chat", "video"])
    .withMessage("Consultation must be Chat or Video"),


  // Minimum consultation fee
  query("minFee")
    .optional()
    .isString()
    .withMessage("Minimum fee must be a single value")
    .bail()
    .isFloat({ min: 0 })
    .withMessage(
      "Minimum fee must be a positive number or zero"
    )
    .bail()
    .toFloat(),


  // Maximum consultation fee
  query("maxFee")
    .optional()
    .isString()
    .withMessage("Maximum fee must be a single value")
    .bail()
    .isFloat({ min: 0 })
    .withMessage(
      "Maximum fee must be a positive number or zero"
    )
    .bail()
    .toFloat()
    .custom((value, { req }) => {

      if (
        req.query.minFee !== undefined &&
        Number(value) < Number(req.query.minFee)
      ) {

        throw new Error(
          "Maximum fee must be greater than or equal to minimum fee"
        );
      }

      return true;
    }),


  // Minimum doctor rating
  query("rating")
    .optional()
    .isString()
    .withMessage("Rating must be a single value")
    .bail()
    .isFloat({ min: 0, max: 5 })
    .withMessage("Rating must be between 0 and 5")
    .bail()
    .toFloat()
];


// 2. Validate doctor ID
const getDoctorByIdValidator = [

  param("id")
    .isInt({ min: 1, max: 2147483647 })
    .withMessage("Doctor ID must be a valid positive integer")
    .bail()
    .toInt()
];


// 3. Handle validation errors
const validateRequest = (req, res, next) => {

  const errors = validationResult(req);

  if (!errors.isEmpty()) {

    return res.status(400).json({

      success: false,

      message: "Validation failed",

      errors: errors.array().map((error) => ({
        field: error.path,
        message: error.msg
      }))
    });
  }

  return next();
};


// Export validator functions
module.exports = {
  getDoctorsValidator,
  getDoctorByIdValidator,
  validateRequest
};