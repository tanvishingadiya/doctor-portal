const { body, param, query, validationResult } = require("express-validator");

const STATUSES = ["all status", "open", "in progress", "awaiting response", "resolved", "closed"];
const PRIORITIES = ["Low", "Medium", "High"];
const MESSAGE_TYPES = ["text", "attachment", "file", "voice"];

// Return standardized 400 error payload when any validation rule fails
const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) return next();

  return res.status(400).json({
    success: false,
    message: "Validation failed",
    errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
  });
};

// Reusable string field validator (supports required PUT and optional PATCH modes)
const reqStr = (field, label, { min = 1, max = 255, optional = false } = {}) => {
  const chain = optional
    ? body(field).optional()
    : body(field).exists().withMessage(`${label} is required`);
  return chain
    .bail()
    .isString().withMessage(`${label} must be a string`).bail()
    .trim().notEmpty().withMessage(`${label} is required`).bail()
    .isLength({ min, max }).withMessage(
      min > 1
        ? `${label} must be between ${min} and ${max} characters`
        : `${label} must be ${max} characters or fewer`
    );
};

// Validates fields that accept either camelCase (frontend) or snake_case (Postman/DB) keys
const aliasStr = ({ primary, alias, label, required, max, pattern, patternMsg }) =>
  body().custom((val, { req }) => {
    const hasPrimary = Object.prototype.hasOwnProperty.call(val || {}, primary);
    const hasAlias = Object.prototype.hasOwnProperty.call(val || {}, alias);
    if (!hasPrimary && !hasAlias) {
      if (required) throw new Error(`${label} is required`);
      return true;
    }

    const raw = hasPrimary ? val[primary] : val[alias];
    if (typeof raw !== "string") throw new Error(`${label} must be a string`);

    const trimmed = raw.trim();
    if (!trimmed) throw new Error(`${label} is required`);
    if (trimmed.length > max) throw new Error(`${label} must be ${max} characters or fewer`);
    if (pattern && !pattern.test(trimmed)) throw new Error(patternMsg);

    req.body[hasPrimary ? primary : alias] = trimmed;
    return true;
  });

// Query validation for My Tickets table filters, search, and pagination
const listMyTicketsValidator = [
  query("page").optional().isInt({ min: 1 }).withMessage("Page must be a positive integer").toInt(),
  query("limit").optional().isInt({ min: 1, max: 100 }).withMessage("Limit must be between 1 and 100").toInt(),
  query("search").optional().isString().trim().isLength({ max: 100 }).withMessage("Search must be 100 characters or fewer"),
  query("status")
    .optional().isString().trim()
    .custom((v) => !v || STATUSES.includes(v.toLowerCase()))
    .withMessage("Status must be Open, In Progress, Awaiting Response, Resolved, Closed, or All Status"),
  query("category").optional().isString().trim().isLength({ max: 100 }).withMessage("Category must be 100 characters or fewer"),
  query("date").optional().isString().withMessage("Date must be a string").trim(),
];

// Body validation for creating a ticket
const createTicketValidator = [
  reqStr("subject", "Subject", { min: 3, max: 255 }),
  reqStr("category", "Category", { max: 100 }),
  body("description").optional().isString().trim().isLength({ max: 2000 }).withMessage("Description must be 2000 characters or fewer"),
  body("message").optional().isString().trim().isLength({ max: 2000 }).withMessage("Message must be 2000 characters or fewer"),
  body("priority").optional().isString().trim().isIn(PRIORITIES).withMessage("Priority must be Low, Medium, or High"),
];

// Route param validation accepting numeric id (e.g. 1) or ticket_code (e.g. TCK-001)
const ticketIdParamValidator = [
  param("ticketId")
    .exists().withMessage("Ticket ID is required").bail()
    .isString().trim()
    .matches(/^([1-9]\d*|TCK-\d+)$/i)
    .withMessage("Ticket ID must be a positive integer or format like TCK-001"),
];

// Body validation for posting a reply message in a ticket thread
const sendMessageValidator = [
  ...ticketIdParamValidator,
  body().custom((v) => {
    const msg = typeof (v?.message ?? v?.text) === "string" ? (v.message ?? v.text).trim() : "";
    const attachment = typeof v?.attachment_url === "string" ? v.attachment_url.trim() : "";
    if (!msg && !attachment) throw new Error("Message or attachment is required");
    if (msg.length > 2000) throw new Error("Message must be 2000 characters or fewer");
    return true;
  }),
  body("attachment_url").optional({ nullable: true }).isString().trim().isLength({ max: 1000 }).withMessage("Attachment URL must be 1000 characters or fewer"),
  body("message_type").optional().isString().trim().isIn(MESSAGE_TYPES).withMessage("Message type must be text, attachment, file, or voice"),
];

// Profile validation builder shared by PUT (all required) and PATCH (partial)
const buildProfileValidators = (required) => [
  aliasStr({ primary: "firstName", alias: "first_name", label: "First name", required, max: 100 }),
  aliasStr({ primary: "lastName", alias: "last_name", label: "Last name", required, max: 100 }),
  reqStr("email", "Email", { max: 255, optional: !required }).bail().isEmail().withMessage("Enter a valid email address").normalizeEmail(),
  aliasStr({
    primary: "contactNumber",
    alias: "phone",
    label: "Contact number",
    required,
    max: 15,
    pattern: /^[0-9]{10,15}$/,
    patternMsg: "Enter a valid 10 to 15 digit contact number",
  }),
  reqStr("gender", "Gender", { max: 30, optional: !required }),
  reqStr("city", "City", { max: 100, optional: !required }),
  reqStr("state", "State", { max: 100, optional: !required }),
  reqStr("country", "Country", { max: 100, optional: !required }),
  body(["profileImage", "profile_image"]).optional({ nullable: true }).isString().withMessage("Profile image must be a string").trim(),
];

module.exports = {
  validateRequest,
  listMyTicketsValidator,
  createTicketValidator,
  ticketIdParamValidator,
  sendMessageValidator,
  putProfileValidator: buildProfileValidators(true),
  patchProfileValidator: buildProfileValidators(false),
};
