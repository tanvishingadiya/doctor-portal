const express = require("express");
const controller = require("./doctorSupport.controller");
const { attachmentUpload } = require("./doctorSupport.upload");
const {
  supportTicketLimiter,
  supportAttachmentLimiter,
} = require("../../../middleware/rateLimit.middleware");
const {
  authenticate,
  authorizeRoles,
} = require("../../../middleware/auth.middleware");

const router = express.Router();

router.use(authenticate, authorizeRoles("Doctor"));

router.post("/tickets", supportTicketLimiter, controller.createTicket);
router.get("/tickets", controller.listTickets);

router.post(
  "/tickets/:ticketId/attachments",
  supportAttachmentLimiter,
  attachmentUpload,
  controller.addAttachment
);

module.exports = router;