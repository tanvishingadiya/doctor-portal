const service = require("./support-tickets.service");

const wrap = (fn) => async (req, res, next) => {
  try {
    await fn(req, res, next);
  } catch (err) {
    next(err);
  }
};

const metadata = wrap(async (req, res) => {
  const role = req.query.role || req.user?.roleName;
  const data = await service.getMetadata(role);
  res.status(200).json({ success: true, data });
});

const createTicket = wrap(async (req, res) => {
  const data = await service.createTicket(req.user, req.body, req.files || []);
  res.status(201).json({ success: true, message: "Support ticket created successfully", data });
});

const listMine = wrap(async (req, res) => {
  const data = await service.listMyRaisedTickets(req.user.id, req.query);
  res.status(200).json({ success: true, data: { tickets: data.tickets }, pagination: data.pagination });
});

const getMine = wrap(async (req, res) => {
  const data = await service.getMyRaisedTicket(req.user.id, req.params.ref);
  res.status(200).json({ success: true, data });
});

const replyMine = wrap(async (req, res) => {
  const data = await service.addRequesterMessage(req.user, req.params.ref, {
    text: req.body.text,
    messageType: req.body.messageType,
    durationSeconds: req.body.durationSeconds,
    files: req.files || [],
  });
  res.status(201).json({ success: true, message: "Message sent", data });
});

const downloadMyAttachment = wrap(async (req, res) => {
  const f = await service.getAttachmentFile(req.params.ref, req.params.attachmentId, req.user.id);
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.type(f.mimeType);
  res.download(f.filePath, f.name);
});

const list = wrap(async (req, res) => {
  const data = await service.listTickets(req.user, req.query);
  res.status(200).json({ success: true, data: { tickets: data.tickets }, pagination: data.pagination });
});

const counts = wrap(async (req, res) => {
  const data = await service.getTicketCounts(req.user, req.query);
  res.status(200).json({ success: true, data });
});

const agents = wrap(async (req, res) => {
  res.status(200).json({ success: true, data: { agents: await service.listAgents() } });
});

const getOne = wrap(async (req, res) => {
  res.status(200).json({ success: true, data: await service.getTicket(req.params.ref) });
});

const update = wrap(async (req, res) => {
  const data = await service.updateTicketCompat(req.params.ref, req.user, req.body);
  res.status(200).json({ success: true, message: "Ticket updated successfully", data });
});

const assign = wrap(async (req, res) => {
  const data = await service.assignTicket(req.params.ref, req.user, req.body);
  res.status(200).json({ success: true, message: "Ticket assigned and approved", data });
});

const updateStatus = wrap(async (req, res) => {
  const data = await service.updateStatus(req.params.ref, req.user, req.body);
  res.status(200).json({ success: true, message: "Ticket status updated", data });
});

const approval = wrap(async (req, res) => {
  const data = await service.reviewClosureApproval(req.params.ref, req.user, req.body);
  res.status(200).json({ success: true, message: "Ticket closure review recorded", data });
});

const addNote = wrap(async (req, res) => {
  const data = await service.addInternalNote(req.params.ref, req.user, req.body.note);
  res.status(201).json({ success: true, message: "Internal note added", data });
});

const reply = wrap(async (req, res) => {
  const data = await service.addStaffMessage(req.params.ref, req.user, {
    text: req.body.text,
    messageType: req.body.messageType,
    durationSeconds: req.body.durationSeconds,
    files: req.files || [],
  });
  res.status(201).json({ success: true, message: "Reply sent", data });
});

const downloadAttachment = wrap(async (req, res) => {
  const f = await service.getAttachmentFile(req.params.ref, req.params.attachmentId);
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.type(f.mimeType);
  res.download(f.filePath, f.name);
});

module.exports = {
  metadata,
  createTicket,
  listMine,
  getMine,
  replyMine,
  downloadMyAttachment,
  list,
  counts,
  agents,
  getOne,
  update,
  assign,
  updateStatus,
  approval,
  addNote,
  reply,
  downloadAttachment,
};
