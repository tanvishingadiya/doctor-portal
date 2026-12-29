const express = require("express");
const router = express.Router();

const dashboardController = require("./dashboard.controller");
const { authenticate, authorizeRoles } = require("../../../middleware/auth.middleware");
const { analyticsRangeValidator, validateRequest } = require("./dashboard.validator");

router.use(authenticate, authorizeRoles("Admin"));

router.get(
  "/",
  analyticsRangeValidator,
  validateRequest,
  dashboardController.getDashboard
);
router.get("/summary", dashboardController.getSummary);
router.get(
  "/consultations",
  analyticsRangeValidator,
  validateRequest,
  dashboardController.getConsultations
);
router.get(
  "/registrations",
  analyticsRangeValidator,
  validateRequest,
  dashboardController.getRegistrations
);
router.get(
  "/appointment-trends",
  analyticsRangeValidator,
  validateRequest,
  dashboardController.getAppointmentTrends
);
router.get(
  "/active-users",
  analyticsRangeValidator,
  validateRequest,
  dashboardController.getActiveUsers
);
router.get("/pending-actions", dashboardController.getPendingActions);
router.get("/system-alerts", dashboardController.getSystemAlerts);

module.exports = router;
