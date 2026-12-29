const express = require("express");
const controller = require("./notifications.controller");
const { authenticate, authorizeRoles } = require("../../../middleware/auth.middleware");
const { createRules, listRules, validate } = require("./notifications.validator");
const router = express.Router();
router.use(authenticate, authorizeRoles("Admin"));
router.post("/", createRules, validate, controller.create);
router.get("/", listRules, validate, controller.list);
module.exports = router;
