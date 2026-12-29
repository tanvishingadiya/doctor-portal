const { query, param, validationResult, matchedData } = require("express-validator");

const date = (field) => query(field).optional().isString().bail()
  .matches(/^\d{4}-\d{2}-\d{2}$/).bail().isISO8601({ strict: true });

const instant = (field) => query(field).optional().isString().bail()
  .matches(/^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d{3})?Z$/)
  .bail().isISO8601({ strict: true });

const listValidator = [
  instant("from_at"),
  instant("before_at"),
  query("page").optional().isString().bail().isInt({ min: 1, max: 1000000 }).bail().toInt(),
  query("limit").optional().isString().bail().isInt({ min: 1, max: 100 }).bail().toInt(),
  query("search").optional().isString().bail().trim().isLength({ max: 150 }),
  query("status").optional().isString().bail().isIn(["pending", "paid", "failed", "refunded"]),
  query("consultation_type").optional().isString().bail().isIn(["video", "audio", "chat", "in_person"]),
  query("payment_source").optional().isString().bail().isIn(["self_pay", "insurance", "cash_offline", "online_payment"]),
  date("from"),
  date("to"),
];
const invoiceValidator = [param("invoiceNumber").matches(/^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$/)];

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false, message: "Invalid billing request",
      errors: errors.array({ onlyFirstError: true }).map(({ path, msg }) => ({ field: path, message: msg })),
    });
  }

  const { from, to, from_at, before_at } = matchedData(req, { locations: ["query"] });
  if ((from_at || before_at) && (from || to || !from_at || !before_at ||
      !(Date.parse(from_at) < Date.parse(before_at)))) {
    return res.status(400).json({ success: false, message: "Invalid invoice time range" });
  }
  if (from && to && from > to) {
    return res.status(400).json({ success: false, message: "From date must be on or before to date" });
  }
  return next();
};

module.exports = { listValidator, invoiceValidator, validate };
