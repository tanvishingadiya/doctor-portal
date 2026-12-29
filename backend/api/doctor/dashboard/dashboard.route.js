const express = require("express");
const { authenticate, authorizeRoles } = require("../../../middleware/auth.middleware");
const controller = require("./dashboard.controller");

const router = express.Router();
router.use(authenticate, authorizeRoles("Doctor"));
router.get("/", controller.getDashboard);

module.exports = router;
