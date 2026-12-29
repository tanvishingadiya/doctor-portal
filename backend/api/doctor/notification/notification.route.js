const express = require("express");
const { authenticate, authorizeRoles } = require("../../../middleware/auth.middleware");
const controller = require("./notification.controller");
const validator = require("./notification.validator");

const router = express.Router();

router.use(authenticate, authorizeRoles("Doctor"));

router.get("/unread-count", controller.unreadCount);
router.patch("/read-all", controller.markAllRead);
router.get("/", validator.listValidator, controller.list);
router.patch("/:notificationId/read", validator.idValidator, controller.markRead);

module.exports = router;
