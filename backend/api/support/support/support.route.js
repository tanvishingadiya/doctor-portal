const express = require("express");
const router = express.Router();

const ctrl = require("./support.controller");
const { authenticate } = require("../../../middleware/auth.middleware");
const v = require("./support.validator");
const supportTicketRoutes = require("../support-tickets/support-tickets.route");

// Support Tickets (support + admin only). It does its own authenticate + role check,
// so it is mounted before the shared authenticate below.
router.use("/tickets", supportTicketRoutes);

// All support portal endpoints require a valid JWT
router.use(authenticate);

// My Tickets table (list with filters/search) and ticket creation
router
  .route("/my-tickets")
  .get(v.listMyTicketsValidator, v.validateRequest, ctrl.getMyTickets)
  .post(v.createTicketValidator, v.validateRequest, ctrl.createMyTicket);

// Ticket details page (summary + message thread)
router.get(
  "/my-tickets/:ticketId",
  v.ticketIdParamValidator,
  v.validateRequest,
  ctrl.getMyTicketDetails
);

// Post a reply message inside a ticket thread
router.post(
  "/my-tickets/:ticketId/messages",
  v.sendMessageValidator,
  v.validateRequest,
  ctrl.sendMyTicketMessage
);

// Support Profile page (fetch, full update, partial update)
router
  .route("/profile")
  .get(ctrl.getProfile)
  .put(v.putProfileValidator, v.validateRequest, ctrl.updateProfile)
  .patch(v.patchProfileValidator, v.validateRequest, ctrl.updateProfile);

module.exports = router;
