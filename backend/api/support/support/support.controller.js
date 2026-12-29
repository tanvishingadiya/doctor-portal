const supportService = require("./support.service");

// Wraps service calls with uniform JSON responses and error forwarding
const handle = (fn, message, status = 200, mapResult = (data) => ({ data })) =>
  async (req, res, next) => {
    try {
      const result = await fn(req);
      return res.status(status).json({ success: true, message, ...mapResult(result) });
    } catch (error) {
      return next(error);
    }
  };

module.exports = {
  // Ticket table list + filters
  getMyTickets: handle(
    (req) => supportService.getMyTickets(req.user.id, req.query),
    "Tickets retrieved successfully",
    200,
    ({ tickets, pagination }) => ({ data: tickets, pagination })
  ),
  // Create ticket
  createMyTicket: handle(
    (req) => supportService.createMyTicket(req.user.id, req.body),
    "Ticket created successfully",
    201
  ),
  // Ticket details + message thread
  getMyTicketDetails: handle(
    (req) => supportService.getMyTicketDetails(req.user.id, req.params.ticketId),
    "Ticket details retrieved successfully"
  ),
  // Add reply to ticket thread
  sendMyTicketMessage: handle(
    (req) => supportService.sendMyTicketMessage(req.user.id, req.params.ticketId, req.body),
    "Message sent successfully",
    201
  ),
  // Fetch support profile
  getProfile: handle(
    (req) => supportService.getProfile(req.user.id),
    "Profile retrieved successfully"
  ),
  // Update support profile
  updateProfile: handle(
    (req) => supportService.updateProfile(req.user.id, req.body),
    "Profile updated successfully"
  ),
};
