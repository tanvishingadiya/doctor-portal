const { body, query, param, validationResult } = require("express-validator");

const APPROVAL_STATUSES = [
  "pending_assignment",
  "approved",
  "pending_closure",
  "closure_approved",
  "closure_rejected",
];
const OWNER_ROLES = ["patient", "doctor"];
const MAX_PAGE_SIZE = 50;

const refRule = [
  param("ref")
    .matches(/^(\d+|TCK-\d+)$/i)
    .withMessage("Ticket id must be like TCK-001 or a number"),
];

const attachmentRules = [
  ...refRule,
  param("attachmentId").isInt({ min: 1 }).withMessage("Invalid attachment id"),
];

const metadataRules = [
  query("role")
    .optional()
    .isString()
    .trim()
    .toLowerCase()
    .isIn(["patient", "doctor", "support", "admin"])
    .withMessage("Invalid role filter"),
];

const createRules = [
  body("subject")
    .exists()
    .withMessage("Subject is required")
    .bail()
    .isString()
    .trim()
    .isLength({ min: 3, max: 255 })
    .withMessage("Subject must be between 3 and 255 characters"),
  body("description")
    .optional({ nullable: true })
    .isString()
    .trim()
    .isLength({ max: 4000 })
    .withMessage("Description cannot exceed 4000 characters"),
  body().custom((v) => {
    if (!v?.categoryId && !v?.category && !v?.issueType) {
      throw new Error("Category or Issue Type is required");
    }
    return true;
  }),
  body("categoryId").optional().isInt({ min: 1 }).withMessage("categoryId must be a positive integer"),
  body("priorityId").optional().isInt({ min: 1 }).withMessage("priorityId must be a positive integer"),
  body("contactMethodId")
    .optional()
    .isInt({ min: 1 })
    .withMessage("contactMethodId must be a positive integer"),
  body("durationSeconds").optional().isInt({ min: 1, max: 3600 }).withMessage("Invalid voice duration"),
];

const listRules = [
  query("page").optional().isInt({ min: 1 }).withMessage("page must be 1 or more").toInt(),
  query("limit")
    .optional()
    .isInt({ min: 1, max: MAX_PAGE_SIZE })
    .withMessage(`limit must be between 1 and ${MAX_PAGE_SIZE}`)
    .toInt(),
  query("status").optional().isString().trim().isLength({ max: 50 }),
  query("statusId").optional().isInt({ min: 1 }).toInt(),
  query("category").optional().isString().trim().isLength({ max: 100 }),
  query("categoryId").optional().isInt({ min: 1 }).toInt(),
  query("priority").optional().isString().trim().isLength({ max: 50 }),
  query("priorityId").optional().isInt({ min: 1 }).toInt(),
  query("role")
    .optional()
    .trim()
    .toLowerCase()
    .isIn(OWNER_ROLES)
    .withMessage(`role must be one of: ${OWNER_ROLES.join(", ")}`),
  query("approvalStatus")
    .optional()
    .isIn(APPROVAL_STATUSES)
    .withMessage(`approvalStatus must be one of: ${APPROVAL_STATUSES.join(", ")}`),
  query("assignedAgentId").optional().isInt({ min: 1 }).toInt(),
  query("assignedToMe").optional().isBoolean(),
  query("date")
    .optional()
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage("date must be in YYYY-MM-DD format"),
  query("search").optional().trim().isLength({ max: 100 }).withMessage("search is too long"),
];

const assignRules = [
  ...refRule,
  body("assignedAgentId")
    .exists()
    .withMessage("assignedAgentId is required")
    .bail()
    .isInt({ min: 1 })
    .withMessage("assignedAgentId must be a valid support user id"),
  body("priorityId").optional().isInt({ min: 1 }),
  body("priority").optional().isString().trim(),
  body("remarks").optional().isString().trim().isLength({ max: 500 }),
];

const statusRules = [
  ...refRule,
  body().custom((v) => {
    if (!v?.statusId && !v?.status) throw new Error("statusId or status is required");
    return true;
  }),
  body("statusId").optional().isInt({ min: 1 }),
  body("status").optional().isString().trim(),
  body("internalNote").optional().isString().trim().isLength({ max: 500 }),
];

const approvalRules = [
  ...refRule,
  body("decision")
    .exists()
    .withMessage("decision is required")
    .bail()
    .isIn(["approve", "reject"])
    .withMessage("decision must be approve or reject"),
  body("remarks").optional().isString().trim().isLength({ max: 500 }),
];

const noteRules = [
  ...refRule,
  body("note")
    .exists()
    .withMessage("note is required")
    .bail()
    .isString()
    .trim()
    .notEmpty()
    .withMessage("note cannot be empty")
    .isLength({ max: 1000 })
    .withMessage("note cannot exceed 1000 characters"),
];

const updateRules = [
  ...refRule,
  body("status").optional().isString().trim(),
  body("statusId").optional().isInt({ min: 1 }),
  body("priority").optional().isString().trim(),
  body("priorityId").optional().isInt({ min: 1 }),
  body("assignedAgentId").optional({ values: "null" }).isInt({ min: 1 }),
  body("internalNote").optional().isString().trim().isLength({ max: 500 }),
];

const messageRules = [
  ...refRule,
  body("text").optional().isString().trim().isLength({ max: 2000 }).withMessage("Message cannot exceed 2000 characters"),
  body("messageType").optional().isIn(["text", "voice", "file"]).withMessage("Invalid messageType"),
  body("durationSeconds").optional().isInt({ min: 1, max: 3600 }),
];

const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) return next();
  return res.status(400).json({
    success: false,
    message: errors.array()[0].msg,
    errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
  });
};

module.exports = {
  metadataRules,
  createRules,
  listRules,
  refRule,
  attachmentRules,
  assignRules,
  statusRules,
  approvalRules,
  noteRules,
  updateRules,
  messageRules,
  validateRequest,
};
