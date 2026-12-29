const express = require("express");
const { authenticate, authorizeRoles } = require("../../../middleware/auth.middleware");
const controller = require("./report.controller");
const { periodValidator, validate } = require("./report.validator");

const router = express.Router();
router.use(authenticate, authorizeRoles("Doctor"));
router.get("/analytics", periodValidator, validate, controller.analytics);
router.get("/export", periodValidator, validate, controller.exportReport);

module.exports = router;
