const { body, param, query, validationResult } = require("express-validator");

// STEP 1: Common helper to return 400 if any validation rule fails
const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  return next();
};

const idParamValidator = [
  param("id")
    .isInt({ min: 1 })
    .withMessage("Valid appointment ID is required")
    .toInt(),
];

const listValidator = [
  query("tab")
    .optional()
    .isIn(["requests", "upcoming", "past"])
    .withMessage("tab must be requests, upcoming, or past"),
];

const bookAppointmentValidator = [
  body("doc_id")
    .isInt({ min: 1 })
    .withMessage("Valid doctor ID is required")
    .toInt(),
  body("visit_for")
    .isIn(["myself", "dependent"])
    .withMessage("visit_for must be myself or dependent"),
  body("dependent_name").optional({ nullable: true }).isString().trim(),
  body("symptoms")
    .isString()
    .trim()
    .notEmpty()
    .withMessage("Symptoms are required"),
  body("contact_phone")
    .isString()
    .trim()
    .matches(/^[0-9+\s-]{10,20}$/)
    .withMessage("Valid phone number is required"),
  body("contact_email")
    .isEmail()
    .withMessage("Valid email is required")
    .normalizeEmail(),
  body("guest_email")
    .optional({ nullable: true, checkFalsy: true })
    .isEmail()
    .normalizeEmail(),
  body("scheduled_at")
    .optional()
    .isISO8601()
    .withMessage("Valid scheduled_at ISO timestamp is required"),
  body("scheduled_date")
    .if(body("scheduled_at").not().exists())
    .isISO8601()
    .withMessage("Valid date (YYYY-MM-DD) is required"),
  body("scheduled_time")
    .if(body("scheduled_at").not().exists())
    .isString()
    .trim()
    .notEmpty()
    .withMessage("Time slot is required"),
];

const pricingValidator = [
  ...idParamValidator,
  body("coupon_code").optional({ nullable: true }).isString().trim(),
  body("use_insurance")
    .isBoolean()
    .withMessage("use_insurance must be boolean"),
  body("payment_method").optional().isIn(["UPI", "Net Banking", "Card"]),
];

const lobbyValidator = [
  ...idParamValidator,
  body("lobby_status").isIn(["Waiting", "In Call", "Ended"]),
];

const consultationValidator = [
  ...idParamValidator,
  body("action")
    .isIn(["start", "end"])
    .withMessage("action must be start or end"),
];

const rescheduleValidator = [
  ...idParamValidator,
  body("scheduled_at")
    .optional()
    .isISO8601()
    .withMessage("Valid scheduled_at ISO timestamp is required"),
  body("scheduled_date")
    .if(body("scheduled_at").not().exists())
    .isISO8601()
    .withMessage("Valid date (YYYY-MM-DD) is required"),
  body("scheduled_time")
    .if(body("scheduled_at").not().exists())
    .isString()
    .trim()
    .notEmpty()
    .withMessage("Time slot is required"),
];

const messageValidator = [
  ...idParamValidator,
  body("message_text")
    .isString()
    .trim()
    .notEmpty()
    .withMessage("Message text is required"),
];

// STEP 1A: Coupon preview & Attachment validators
const previewCouponValidator = [
  ...idParamValidator,
  body("coupon_code")
    .isString()
    .trim()
    .notEmpty()
    .withMessage("Coupon code is required"),
];

const addAttachmentValidator = [
  ...idParamValidator,
  body("file_name")
    .isString()
    .trim()
    .notEmpty()
    .withMessage("file_name is required"),
  body("kind")
    .optional()
    .isIn(["pdf", "image"])
    .withMessage("kind must be pdf or image"),
  body("tag").optional().isString().trim(),
  body("file_url")
    .isString()
    .trim()
    .notEmpty()
    .withMessage("file_url is required"),
  body("provider_name").optional().isString().trim(),
];

// STEP 2: Doctor-side validators
const doctorStatusValidator = [
  ...idParamValidator,
  body("status")
    .isIn(["Confirmed", "Rejected", "Needs Info"])
    .withMessage("status must be Confirmed, Rejected, or Needs Info"),
];

const doctorSummaryValidator = [
  ...idParamValidator,
  body("visit_summary")
    .isArray()
    .withMessage("visit_summary must be an array of strings"),
  body("care_instructions")
    .isArray()
    .withMessage("care_instructions must be an array of strings"),
];

const doctorPrescriptionValidator = [
  ...idParamValidator,
  body("specialty").optional().isString().trim(),
  body("medications")
    .isArray({ min: 1 })
    .withMessage("At least 1 medication item is required"),
];

const doctorLabOrderValidator = [
  ...idParamValidator,
  body("test_name")
    .isString()
    .trim()
    .notEmpty()
    .withMessage("test_name is required"),
  body("lab_partner")
    .isString()
    .trim()
    .notEmpty()
    .withMessage("lab_partner is required"),
  body("status")
    .optional()
    .isIn(["Ordered", "Scheduled", "Report Ready", "Cancelled"]),
];

module.exports = {
  validateRequest,
  idParamValidator,
  listValidator,
  bookAppointmentValidator,
  previewCouponValidator,
  pricingValidator,
  lobbyValidator,
  consultationValidator,
  rescheduleValidator,
  addAttachmentValidator,
  messageValidator,
  doctorStatusValidator,
  doctorSummaryValidator,
  doctorPrescriptionValidator,
  doctorLabOrderValidator,
};
