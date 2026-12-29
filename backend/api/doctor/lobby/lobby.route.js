const express = require("express");
const { query, validationResult } = require("express-validator");
const { authenticate, authorizeRoles } = require("../../../middleware/auth.middleware");
const controller = require("./lobby.controller");

const router = express.Router();
router.use(authenticate, authorizeRoles("Doctor"));
router.get("/", query("date").optional().isISO8601({ strict: true }).withMessage("Use YYYY-MM-DD for date"), (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success: false, message: "Invalid date filter" });
  return next();
}, controller.list);

module.exports = router;
