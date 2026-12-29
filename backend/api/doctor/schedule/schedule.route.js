const express = require("express");
const { authenticate, authorizeRoles } = require("../../../middleware/auth.middleware");
const { createRule, listRules, changeRule } = require("./schedule.controller");
const { ruleValidator, validateRule } = require("./schedule.validator");

const router = express.Router();
router.use(authenticate, authorizeRoles("Doctor"));
router.param("id", (req, res, next, id) => {
  if (!/^[1-9]\d{0,9}$/.test(id) || Number(id) > 2147483647) {
    return res.status(400).json({ success: false, message: "Invalid schedule rule ID" });
  }
  next();
});
router.post("/rules", ruleValidator, validateRule, createRule);
router.get("/rules", listRules);
router.put("/rules/:id", ruleValidator, validateRule, changeRule);
router.delete("/rules/:id", changeRule);

module.exports = router;
