// Single API route for the Notification page (/api/notifications)
const express = require("express");
const router = express.Router();

const ctrl = require("./notification.controller");
const { authenticate } = require("../../../middleware/auth.middleware");
const v = require("./notification.validator");

router.use(authenticate);

// GET /api/notifications?type=all|appointment|message|record|payment|system&search=...
router.get(
  "/",
  v.listNotificationsValidator,
  v.validateRequest,
  ctrl.getNotifications
);

module.exports = router;
