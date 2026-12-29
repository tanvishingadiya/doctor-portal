const service = require("./doctorSupport.service");

const asyncHandler = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);

const createTicket = asyncHandler(async (req, res) => {
  const data = await service.createTicket(req.user.id, req.body || {});

  return res.status(201).json({
    success: true,
    message: "Support ticket submitted.",
    data,
  });
});

const listTickets = asyncHandler(async (req, res) => {
  const data = await service.listTickets(req.user.id);

  return res.status(200).json({
    success: true,
    data,
  });
});

const addAttachment = asyncHandler(async (req, res) => {
  const data = await service.addAttachment(
    req.user.id,
    req.params.ticketId,
    req.file
  );

  return res.status(201).json({
    success: true,
    message: "Attachment uploaded.",
    data,
  });
});

module.exports = {
  createTicket,
  listTickets,
  addAttachment,
};