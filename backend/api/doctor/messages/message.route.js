const express = require("express");
const controller = require("./message.controller");
const { messageAttachmentUpload } = require("./message.upload");
const {
  authenticate,
  authorizeRoles,
} = require("../../../middleware/auth.middleware");

const router = express.Router();

router.use(authenticate, authorizeRoles("Doctor", "Patient"));

router.post("/conversations", controller.createConversation);
router.get("/conversations", controller.listConversations);

router.get(
  "/conversations/:conversationId/messages",
  controller.listMessages
);

router.post(
  "/conversations/:conversationId/attachments",
  messageAttachmentUpload,
  controller.uploadAttachment
);

router.get(
  "/conversations/:conversationId/messages/:messageId/file",
  controller.downloadAttachment
);

router.patch(
  "/conversations/:conversationId/read",
  controller.markConversationRead
);

module.exports = router;