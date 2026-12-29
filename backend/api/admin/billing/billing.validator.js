const { query, param, body, header, validationResult } = require("express-validator");
const supportedCurrencies = new Set(typeof Intl.supportedValuesOf === "function" ? Intl.supportedValuesOf("currency") : []);
const supportedCurrency = (value) => supportedCurrencies.has(value);

const listValidators = [
  query("page").optional().isInt({ min: 1, max: 100000 }).toInt(),
  query("limit").optional().isInt({ min: 1, max: 100 }).toInt(),
  query("search").optional().isString().trim().isLength({ max: 100 }),
  query("sort_by").optional().isIn(["date", "amount", "status", "provider", "patient"]),
  query("sort_order").optional().isIn(["asc", "desc"]),
  query("status").optional().isString().trim().isIn(["Pending", "Paid", "Failed", "Refunded", "Cancelled", "Success", "pending", "processing", "settled", "failed", "in_progress", "approved", "rejected"]),
  query("currency").optional().isString().trim().custom(supportedCurrency),
  query("from").optional().isISO8601({ strict: true, strictSeparator: true }),
  query("to").optional().isISO8601({ strict: true, strictSeparator: true }),
  query().custom((_, { req }) => {
    const { from, to } = req.query;
    if (Boolean(from) !== Boolean(to)) throw new Error("from and to must be provided together");
    if (from && to && (new Date(from) > new Date(to) || (new Date(to) - new Date(from)) / 86400000 > 366)) throw new Error("Invalid date range");
    return true;
  }),
];
const idValidator = [param("id").matches(/^(?:IC-[1-9]\d{0,15}|[1-9]\d{0,9}|[1-9]\d{0,9}-[A-Z]{3}|AP-[1-9]\d{0,9}|PAY-[1-9]\d{0,9}|INV-[1-9]\d{0,9})$/)];
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success: false, message: errors.array()[0].msg, errors: errors.array() });
  req.billingFilters = { page: req.query.page || 1, limit: req.query.limit || 25, search: req.query.search, status: req.query.status, from: req.query.from, to: req.query.to, sort_by: req.query.sort_by, sort_order: req.query.sort_order, currency: req.query.currency };
  return next();
};

const payoutRequestValidators = [
  param("id").matches(/^[1-9]\d{0,9}(?:-[A-Z]{3})?$/),
  body("currency").optional().isString().trim().custom(supportedCurrency),
  body("amount_minor").isInt({ min: 1, max: Number.MAX_SAFE_INTEGER }).toInt(),
  header("idempotency-key").isString().trim().isLength({ min: 8, max: 120 }),
];
const payoutStatusValidators = [
  param("payoutId").isInt({ min: 1, max: Number.MAX_SAFE_INTEGER }).toInt(),
  body("status").isIn(["processing", "failed"]),
  body("failure_reason").if((value, { req }) => req.body.status === "failed").isString().trim().isLength({ min: 1, max: 1000 }),
];
const settlementValidators = [
  param("payoutId").isInt({ min: 1, max: Number.MAX_SAFE_INTEGER }).toInt(),
  body("settlement_reference").isString().trim().isLength({ min: 1, max: 100 }),
  body("verification_note").isString().trim().isLength({ min: 1, max: 1000 }),
];
const payoutRequestIdValidator = [param("payoutId").isInt({ min: 1, max: Number.MAX_SAFE_INTEGER }).toInt()];
const providerPayoutIdValidator = [
  param("id").matches(/^[1-9]\d{0,9}(?:-[A-Z]{3})?$/),
  query("currency").optional().isString().trim().custom(supportedCurrency),
];
const insuranceClaimId = [param("id").matches(/^(?:IC-[1-9]\d{0,15}|[1-9]\d{0,9})$/)];
const insuranceClaimCreateValidators = [
  body("claim_number").isString().trim().isLength({ min: 1, max: 100 }),
  body("patient_invoice_id").isInt({ min: 1 }).toInt(),
  body("insurance_id").isInt({ min: 1 }).toInt(),
  body("doctor_invoice_id").optional({ nullable: true }).isInt({ min: 1 }).toInt(),
  body("beneficiary_type").isIn(["patient", "doctor"]),
  body("claim_amount_minor").isInt({ min: 1, max: Number.MAX_SAFE_INTEGER }).toInt(),
  body("verification_reference").isString().trim().isLength({ min: 1, max: 120 }),
  body("verification_note").isString().trim().isLength({ min: 1, max: 1000 }),
];
const insuranceClaimStatusValidators = [
  ...insuranceClaimId,
  body("status").isIn(["approved", "rejected"]),
  body("verification_reference").isString().trim().isLength({ min: 1, max: 120 }),
  body("verification_note").isString().trim().isLength({ min: 1, max: 1000 }),
];
const insuranceSettlementCreateValidators = [
  param("id").matches(/^IC-[1-9]\d{0,15}$/),
  body("amount_minor").optional().isInt({ min: 1, max: Number.MAX_SAFE_INTEGER }).toInt(),
  header("idempotency-key").isString().trim().isLength({ min: 8, max: 120 }),
];
const insuranceSettlementStatusValidators = [
  param("settlementId").isInt({ min: 1, max: Number.MAX_SAFE_INTEGER }).toInt(),
  body("status").isIn(["processing", "failed"]),
  body("failure_reason").if((value, { req }) => req.body.status === "failed").isString().trim().isLength({ min: 1, max: 1000 }),
];
const insuranceSettlementConfirmationValidators = [
  param("settlementId").isInt({ min: 1, max: Number.MAX_SAFE_INTEGER }).toInt(),
  body("settlement_reference").isString().trim().isLength({ min: 1, max: 120 }),
  body("verification_note").isString().trim().isLength({ min: 1, max: 1000 }),
];
const insuranceSettlementIdValidator = [param("settlementId").isInt({ min: 1, max: Number.MAX_SAFE_INTEGER }).toInt()];
module.exports = { listValidators, idValidator, validate, payoutRequestValidators, payoutStatusValidators, settlementValidators, payoutRequestIdValidator, providerPayoutIdValidator, insuranceClaimId, insuranceClaimCreateValidators, insuranceClaimStatusValidators, insuranceSettlementCreateValidators, insuranceSettlementStatusValidators, insuranceSettlementConfirmationValidators, insuranceSettlementIdValidator };
