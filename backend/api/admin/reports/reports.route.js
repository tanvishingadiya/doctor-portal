const express = require("express");
const router = express.Router();

const reportsController = require("./reports.controller");
const { authenticate, authorizeRoles } = require("../../../middleware/auth.middleware");
const { analyticsRangeValidator, validateRequest } = require("./reports.validator");

router.use(authenticate, authorizeRoles("Admin"));

router.get(
  "/",
  analyticsRangeValidator,
  validateRequest,
  reportsController.getReports
);
router.get(
  "/summary",
  analyticsRangeValidator,
  validateRequest,
  reportsController.getSummary
);
router.get(
  "/platform-usage",
  analyticsRangeValidator,
  validateRequest,
  reportsController.getPlatformUsage
);
router.get(
  "/appointment-completion",
  analyticsRangeValidator,
  validateRequest,
  reportsController.getAppointmentCompletion
);
router.get(
  "/performance",
  analyticsRangeValidator,
  validateRequest,
  reportsController.getPerformance
);

module.exports = router;
