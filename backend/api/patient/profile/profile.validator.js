const { body, validationResult } = require("express-validator");

const optionalString = (field, max) => body(field).optional({ nullable: true })
  .isString().withMessage(`${field} must be a string`).bail().trim().isLength({ max });

const updateProfileValidator = [
  body("email").optional().isString().custom((value, { req }) => {
    if (value !== req.user.email) throw new Error("Email changes require the email verification process");
    return true;
  }),
  ...["first_name", "last_name", "phone", "country", "state", "profile_picture", "gender", "blood_group", "emergency_contact_number", "emergency_contact_name", "full_address", "zipcode", "location_state", "service_key"].map((field) => optionalString(field, 255)),
  body("date_of_birth").optional({ nullable: true, checkFalsy: true }).isISO8601().withMessage("date_of_birth must be a valid date"),
  body("has_insurance").optional().isBoolean().withMessage("has_insurance must be a boolean").toBoolean(),
  body("insurance").optional({ nullable: true }).isObject().withMessage("insurance must be an object"),
  ...["insurance_number", "policy_holder", "coverage_type"].map((field) => body(`insurance.${field}`).if(body("insurance").exists()).optional({ nullable: true }).isString().trim().isLength({ max: 255 })),
  ...["valid_from", "valid_until"].map((field) => body(`insurance.${field}`).if(body("insurance").exists()).optional({ nullable: true, checkFalsy: true }).isISO8601().withMessage(`${field} must be a valid date`)),
  body("insurance").custom((insurance, { req }) => {
    if (req.body.has_insurance && !insurance) throw new Error("Insurance details are required when has_insurance is true");
    if (insurance?.valid_from && insurance?.valid_until && insurance.valid_until < insurance.valid_from) throw new Error("valid_until cannot be earlier than valid_from");
    return true;
  }),
];

const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success: false, message: "Validation failed", errors: errors.array().map(({ path, msg }) => ({ field: path, message: msg })) });
  return next();
};

module.exports = { updateProfileValidator, validateRequest };
