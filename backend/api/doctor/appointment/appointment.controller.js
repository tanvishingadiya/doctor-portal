const appointmentService = require("./appointment.service");

const handle = (action, status = 200) => async (req, res, next) => {
  try {
    const data = await action(req);
    return res.status(status).json({ success: true, data });
  } catch (error) {
    return next(error);
  }
};

const list = handle((req) => appointmentService.list(req.user, {
  ...req.appointmentInput,
  tab: req.appointmentInput.tab || null,
  date: req.appointmentInput.date || "all",
  page: req.appointmentInput.page || 1,
  page_size: req.appointmentInput.page_size || 25,
  order: req.appointmentInput.order || (req.appointmentInput.tab === "past" ? "desc" : "asc"),
}));

const getById = handle((req) => appointmentService.getById(req.user, req.params.appointmentId));
const accept = handle((req) => appointmentService.accept(req.user, req.params.appointmentId));
const reject = handle((req) => appointmentService.reject(req.user, req.params.appointmentId, req.appointmentInput));
const requestInfo = handle((req) => appointmentService.requestInfo(req.user, req.params.appointmentId, req.appointmentInput));
const cancel = handle((req) => appointmentService.cancel(req.user, req.params.appointmentId, req.appointmentInput));
const reschedule = handle((req) => appointmentService.reschedule(req.user, req.params.appointmentId, req.appointmentInput));
const complete = handle(async (req) => {
  const data = await appointmentService.complete(req.user, req.params.appointmentId, "completed");
  req.app.get("io")?.to(`consultation:${data.appointmentId}`).emit("consultation:ended", { appointmentId: data.appointmentId });
  return data;
});
const start = handle((req) => appointmentService.start(req.user, req.params.appointmentId));
const updateNotes = handle((req) => appointmentService.updateNotes(req.user, req.params.appointmentId, req.body || {}));
const noShow = handle((req) => appointmentService.complete(req.user, req.params.appointmentId, "no_show"));
const listMessages = handle((req) => appointmentService.getMessages(req.user, req.params.appointmentId));
const addMessage = handle((req) => appointmentService.addMessage(req.user, req.params.appointmentId, req.appointmentInput.message), 201);

module.exports = {
  list,
  getById,
  accept,
  reject,
  requestInfo,
  cancel,
  reschedule,
  complete,
  start,
  updateNotes,
  noShow,
  listMessages,
  addMessage,
};
