const express = require("express");
const controller = require("./notifications.controller");
const v = require("./notifications.validator");
const { authenticate } = require("../../../middleware/auth.middleware");

const router = express.Router();

router.use(authenticate);

router.get("/", v.listRules, v.validateRequest, controller.list);
router.get("/unread-count", controller.unreadCount);
router.patch("/read-all", controller.markAllRead);
router.patch("/:id/read", v.markReadRules, v.validateRequest, controller.markRead);

module.exports = router;
