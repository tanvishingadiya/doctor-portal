// Request validation rules for Insurance & Billing routes
const { body, param, query, validationResult } = require("express-validator");

// Send standardized 400 response when validation fails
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

// Reusable field builders
const reqStr = (field, label, max = 150) =>
  body(field).exists().withMessage(`${label} is required`).bail().isString().trim().notEmpty().withMessage(`${label} is required`).isLength({ max });

const optStr = (field, max = 150) =>
  body(field).optional({ nullable: true }).isString().trim().isLength({ max });

const optDate = (field, label) =>
  body(field).optional({ nullable: true, checkFalsy: true }).isISO8601().withMessage(`${label} must be a valid YYYY-MM-DD date`);

// Insurance validators
const createInsuranceValidator = [
  reqStr("provider_name", "Provider name"),
  reqStr("policy_number", "Policy number", 100),
  reqStr("policy_holder", "Policy holder"),
  optStr("coverage_type", 100),
  body("status").optional({ nullable: true }).isIn(["Active", "Inactive", "Expired", "active", "inactive", "expired"]).withMessage("Status must be Active, Inactive, or Expired"),
  optDate("valid_from", "Valid from date"),
  optDate("valid_until", "Valid until date"),
];

const updateInsuranceValidator = [
  param("id").optional().isInt({ min: 1 }).withMessage("Valid insurance ID is required"),
  body("provider_name").optional().isString().trim().notEmpty().isLength({ max: 150 }),
  body("policy_number").optional().isString().trim().notEmpty().isLength({ max: 100 }),
  body("policy_holder").optional().isString().trim().notEmpty().isLength({ max: 150 }),
  optStr("coverage_type", 100),
  body("status").optional().isIn(["Active", "Inactive", "Expired", "active", "inactive", "expired"]).withMessage("Status must be Active, Inactive, or Expired"),
  optDate("valid_from", "Valid from date"),
  optDate("valid_until", "Valid until date"),
];

// Document validators (JSON body validated here; multipart uploads parsed in controller)
const uploadDocumentJsonValidator = (req, res, next) => {
  if (req.is("multipart/form-data")) return next();
  return Promise.all([
    reqStr("file_name", "File name", 255).run(req),
    optStr("file_path", 500).run(req),
    body("file_base64").optional({ nullable: true }).isString().run(req),
    optStr("doctor_name", 150).run(req),
    body("insurance_id").optional({ nullable: true }).isInt({ min: 1 }).run(req),
  ]).then(() => validateRequest(req, res, next));
};

const documentIdParamValidator = [param("id").isInt({ min: 1 }).withMessage("Valid document ID is required")];
const shareDocumentValidator = [...documentIdParamValidator, body("shared_with").optional({ nullable: true }).isString().trim().notEmpty().isLength({ max: 255 })];

// Invoice validators
const INVOICE_STATUSES = ["Pending", "Success", "Failed", "Cancelled", "pending", "success", "failed", "cancelled", "paid", "Paid"];

const createInvoiceValidator = [
  body("invoice_no").optional({ nullable: true, checkFalsy: true }).isString().trim().isLength({ max: 50 }),
  reqStr("service", "Service"),
  body("billing_date").exists().withMessage("Billing date is required").bail().isISO8601().withMessage("Billing date must be a valid YYYY-MM-DD date"),
  body("consultation_fee").optional({ nullable: true }).isFloat({ min: 0 }),
  body("additional_charges").optional({ nullable: true }).isFloat({ min: 0 }),
  body("covered_amount").optional({ nullable: true }).isFloat({ min: 0 }),
  body("insurance_applied").optional({ nullable: true }).isBoolean(),
  body("insurance_id").optional({ nullable: true }).isInt({ min: 1 }),
  body("status").optional({ nullable: true }).isIn(INVOICE_STATUSES).withMessage("Invalid invoice status"),
];

const updateInvoiceStatusValidator = [
  body("status").exists().withMessage("Status is required").bail().isIn(INVOICE_STATUSES).withMessage("Invalid invoice status"),
];

// Payment validators
const PAYMENT_TYPES = ["consultation", "consultations", "subscription", "subscriptions", "Consultation", "Consultations", "Subscription", "Subscriptions"];
const PAYMENT_METHODS = ["credit card", "debit card", "upi", "net banking", "cash", "wallet", "insurance"];

const listPaymentsValidator = [
  query("type").optional().isIn(["all", "All", ...PAYMENT_TYPES]).withMessage("Type filter must be all, consultation, or subscription"),
  query("status").optional().isIn(["Pending", "Success", "Failed", "pending", "success", "failed"]).withMessage("Status filter must be Pending, Success, or Failed"),
];

const createPaymentValidator = [
  body("type")
    .custom((value, { req }) => Boolean(value || req.body.category))
    .withMessage("Payment type (or category) is required")
    .bail()
    .custom((value, { req }) => PAYMENT_TYPES.includes(String(value || req.body.category).trim()))
    .withMessage("Payment type must be consultation or subscription"),
  body("category").optional({ nullable: true }).isIn(PAYMENT_TYPES).withMessage("Category must be Consultations or Subscriptions"),
  body("invoice_id").optional({ nullable: true }).isInt({ min: 1 }).withMessage("invoice_id must be a positive integer"),
  body("amount")
    .if((_val, { req }) => !req.body.invoice_id)
    .exists()
    .withMessage("Amount is required when invoice_id is not provided")
    .bail()
    .isFloat({ gt: 0 })
    .withMessage("Amount must be greater than 0"),
  body("amount")
    .optional({ nullable: true })
    .isFloat({ gt: 0 })
    .withMessage("Amount must be greater than 0"),
  optStr("description", 255),
  optStr("service", 255),
  optStr("doctor_name", 150),
  optStr("doctor", 150),
  body("method")
    .optional({ nullable: true, checkFalsy: true })
    .isString()
    .trim()
    .custom((val) => PAYMENT_METHODS.includes(val.toLowerCase()))
    .withMessage("Method must be Credit Card, Debit Card, UPI, Net Banking, Cash, Wallet, or Insurance"),
  body("status").optional({ nullable: true }).isIn(["Pending", "Success", "Failed", "pending", "success", "failed"]).withMessage("Status must be Pending, Success, or Failed"),
  optDate("paid_on", "Paid on date"),
  optDate("date", "Date"),
];

const paymentIdParamValidator = [param("id").isInt({ min: 1 }).withMessage("Valid payment ID is required")];

module.exports = {
  validateRequest,
  createInsuranceValidator,
  updateInsuranceValidator,
  uploadDocumentJsonValidator,
  shareDocumentValidator,
  documentIdParamValidator,
  createInvoiceValidator,
  updateInvoiceStatusValidator,
  listPaymentsValidator,
  createPaymentValidator,
  paymentIdParamValidator,
};
