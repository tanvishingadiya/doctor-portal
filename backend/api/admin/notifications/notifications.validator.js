const { body, query, validationResult } = require("express-validator");
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success: false, message: errors.array()[0].msg, errors: errors.array().map((e) => ({ field: e.path, message: e.msg })) });
  return next();
};
const createRules = [
  body("idempotencyKey").trim().isLength({ min: 8, max: 128 }).withMessage("idempotencyKey must be 8 to 128 characters"),
  body().custom((_, { req }) => {
    const allowed = ["audience", "region", "title", "message", "channels", "idempotencyKey"];
    if (!req.body || Array.isArray(req.body) || typeof req.body !== "object" || !Object.keys(req.body).length) throw new Error("Request body must be a non-empty object");
    const unknown = Object.keys(req.body).find((key) => !allowed.includes(key));
    if (unknown) throw new Error(`Unsupported field: ${unknown}`);
    return true;
  }),
  body("audience").isIn(["ALL_USERS", "PROVIDERS", "PATIENTS", "SPECIFIC_REGION"]),
  body("region").custom((value, { req }) => {
    if (req.body.audience !== "SPECIFIC_REGION") {
      if (value !== undefined) throw new Error("region is only supported for SPECIFIC_REGION audience");
      return true;
    }
    if (!value || typeof value !== "object" || Array.isArray(value) || Object.keys(value).some((k) => !["country", "state"].includes(k)) || typeof value.country !== "string" || typeof value.state !== "string") throw new Error("region requires country and state strings");
    return true;
  }),
  body("region.country").if(body("audience").equals("SPECIFIC_REGION")).trim().isLength({ min: 1, max: 100 }).withMessage("region.country must be 1 to 100 characters"),
  body("region.state").if(body("audience").equals("SPECIFIC_REGION")).trim().isLength({ min: 1, max: 100 }).withMessage("region.state must be 1 to 100 characters"),
  body("title").isString().trim().isLength({ min: 1, max: 150 }),
  body("message").isString().trim().isLength({ min: 1, max: 10000 }),
  body("channels").isArray({ min: 1, max: 2 }).custom((values) => values.every((v) => ["EMAIL", "IN_APP"].includes(v)) && new Set(values).size === values.length),
];
const listRules = [query("page").optional().isInt({ min: 1 }).toInt(), query("limit").optional().isInt({ min: 1, max: 100 }).toInt()];
module.exports = { createRules, listRules, validate };
