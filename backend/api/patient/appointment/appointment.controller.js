const appointmentService = require("./appointment.service");

// ==========================================
// PATIENT CONTROLLERS
// ==========================================

// STEP 1: Create appointment (Get Started)
const bookAppointment = async (req, res, next) => {
  try {
    const data = await appointmentService.bookAppointment(req.user.id, req.body);
    return res.status(201).json({
      success: true,
      message: "Appointment request created",
      data,
    });
  } catch (error) {
    return next(error);
  }
};

// STEP 2: List appointments by tab (requests | upcoming | past)
const listAppointments = async (req, res, next) => {
  try {
    const data = await appointmentService.listAppointments(
      req.user.id,
      req.query.tab
    );
    return res.status(200).json({
      success: true,
      message: "Appointments fetched successfully",
      data,
    });
  } catch (error) {
    return next(error);
  }
};

// STEP 3: Get single appointment details (Summary tab)
const getAppointmentDetails = async (req, res, next) => {
  try {
    const data = await appointmentService.getAppointmentDetails(
      req.user.id,
      req.params.id
    );
    return res.status(200).json({
      success: true,
      message: "Appointment details fetched successfully",
      data,
    });
  } catch (error) {
    return next(error);
  }
};

// STEP 4A: Preview coupon discount before confirming (Apply button)
const previewCoupon = async (req, res, next) => {
  try {
    const data = await appointmentService.previewCoupon(
      req.user.id,
      req.params.id,
      req.body.coupon_code
    );
    return res.status(200).json({
      success: true,
      message: "Coupon applied",
      data,
    });
  } catch (error) {
    return next(error);
  }
};

// STEP 4: Apply coupon/insurance and confirm appointment (Pricing)
const updatePricingAndConfirm = async (req, res, next) => {
  try {
    const data = await appointmentService.updatePricingAndConfirm(
      req.user.id,
      req.params.id,
      req.body
    );
    return res.status(200).json({
      success: true,
      message: "Pricing updated and appointment confirmed",
      data,
    });
  } catch (error) {
    return next(error);
  }
};

// STEP 5: Update lobby waiting status (Lobby)
const updateLobbyStatus = async (req, res, next) => {
  try {
    const data = await appointmentService.updateLobbyStatus(
      req.user.id,
      req.params.id,
      req.body.lobby_status
    );
    return res.status(200).json({
      success: true,
      message: "Lobby status updated",
      data,
    });
  } catch (error) {
    return next(error);
  }
};

// STEP 6: Start or end consultation call (Consultation)
const updateConsultation = async (req, res, next) => {
  try {
    const data = await appointmentService.updateConsultation(
      req.user.id,
      req.params.id,
      req.body.action
    );
    if (req.body.action === "end") {
      req.app.get("io")?.to(`consultation:${Number(req.params.id)}`).emit("consultation:ended", { appointmentId: Number(req.params.id) });
    }
    return res.status(200).json({
      success: true,
      message: `Consultation ${req.body.action}ed`,
      data,
    });
  } catch (error) {
    return next(error);
  }
};

// STEP 7: Reschedule appointment date/time
const rescheduleAppointment = async (req, res, next) => {
  try {
    const data = await appointmentService.rescheduleAppointment(
      req.user.id,
      req.params.id,
      req.body
    );
    return res.status(200).json({
      success: true,
      message: "Appointment rescheduled successfully",
      data,
    });
  } catch (error) {
    return next(error);
  }
};

// STEP 8: Cancel appointment
const cancelAppointment = async (req, res, next) => {
  try {
    const data = await appointmentService.cancelAppointment(
      req.user.id,
      req.params.id
    );
    return res.status(200).json({
      success: true,
      message: "Appointment cancelled successfully",
      data,
    });
  } catch (error) {
    return next(error);
  }
};

// STEP 9: Details Sub-tabs
const getPrescriptions = async (req, res, next) => {
  try {
    const data = await appointmentService.getPrescriptions(
      req.user.id,
      req.params.id
    );
    return res.status(200).json({ success: true, data });
  } catch (error) {
    return next(error);
  }
};

const getLabOrders = async (req, res, next) => {
  try {
    const data = await appointmentService.getLabOrders(
      req.user.id,
      req.params.id
    );
    return res.status(200).json({ success: true, data });
  } catch (error) {
    return next(error);
  }
};

const getAttachments = async (req, res, next) => {
  try {
    const data = await appointmentService.getAttachments(
      req.user.id,
      req.params.id
    );
    return res.status(200).json({ success: true, data });
  } catch (error) {
    return next(error);
  }
};

// STEP 9A: Add an attachment record to the appointment
const addAttachment = async (req, res, next) => {
  try {
    const data = await appointmentService.addAttachment(
      req.user.id,
      req.params.id,
      req.body
    );
    return res.status(201).json({
      success: true,
      message: "Attachment added",
      data,
    });
  } catch (error) {
    return next(error);
  }
};

const getInvoices = async (req, res, next) => {
  try {
    const data = await appointmentService.getInvoices(
      req.user.id,
      req.params.id
    );
    return res.status(200).json({ success: true, data });
  } catch (error) {
    return next(error);
  }
};

const getMessages = async (req, res, next) => {
  try {
    const data = await appointmentService.getMessages(
      req.user.id,
      req.params.id
    );
    return res.status(200).json({ success: true, data });
  } catch (error) {
    return next(error);
  }
};

const sendMessage = async (req, res, next) => {
  try {
    const data = await appointmentService.sendMessage(
      req.user.id,
      req.params.id,
      req.body.message_text
    );
    return res.status(201).json({
      success: true,
      message: "Message sent",
      data,
    });
  } catch (error) {
    return next(error);
  }
};

// ==========================================
// DOCTOR CONTROLLERS
// ==========================================

const listDoctorAppointments = async (req, res, next) => {
  try {
    const data = await appointmentService.listDoctorAppointments(
      req.user.id,
      req.query.status || null
    );
    return res.status(200).json({
      success: true,
      message: "Doctor appointments fetched successfully",
      data,
    });
  } catch (error) {
    return next(error);
  }
};

const updateStatusByDoctor = async (req, res, next) => {
  try {
    const data = await appointmentService.updateStatusByDoctor(
      req.user.id,
      req.params.id,
      req.body.status
    );
    return res.status(200).json({
      success: true,
      message: "Appointment status updated",
      data,
    });
  } catch (error) {
    return next(error);
  }
};

const updateVisitSummaryByDoctor = async (req, res, next) => {
  try {
    const data = await appointmentService.updateVisitSummaryByDoctor(
      req.user.id,
      req.params.id,
      req.body
    );
    return res.status(200).json({
      success: true,
      message: "Visit summary saved",
      data,
    });
  } catch (error) {
    return next(error);
  }
};

const addPrescriptionByDoctor = async (req, res, next) => {
  try {
    const data = await appointmentService.addPrescriptionByDoctor(
      req.user.id,
      req.params.id,
      req.body
    );
    return res.status(201).json({
      success: true,
      message: "Prescription added",
      data,
    });
  } catch (error) {
    return next(error);
  }
};

const addLabOrderByDoctor = async (req, res, next) => {
  try {
    const data = await appointmentService.addLabOrderByDoctor(
      req.user.id,
      req.params.id,
      req.body
    );
    return res.status(201).json({
      success: true,
      message: "Lab order added",
      data,
    });
  } catch (error) {
    return next(error);
  }
};

// Doctor reads messages on an assigned appointment
const getMessagesByDoctor = async (req, res, next) => {
  try {
    const data = await appointmentService.getMessagesByDoctor(
      req.user.id,
      req.params.id
    );
    return res.status(200).json({ success: true, data });
  } catch (error) {
    return next(error);
  }
};

// Doctor sends a reply message on an assigned appointment
const sendMessageByDoctor = async (req, res, next) => {
  try {
    const data = await appointmentService.sendMessageByDoctor(
      req.user.id,
      req.params.id,
      req.body.message_text
    );
    return res.status(201).json({
      success: true,
      message: "Reply sent",
      data,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  bookAppointment,
  listAppointments,
  getAppointmentDetails,
  previewCoupon,
  updatePricingAndConfirm,
  updateLobbyStatus,
  updateConsultation,
  rescheduleAppointment,
  cancelAppointment,
  getPrescriptions,
  getLabOrders,
  getAttachments,
  addAttachment,
  getInvoices,
  getMessages,
  sendMessage,
  listDoctorAppointments,
  updateStatusByDoctor,
  updateVisitSummaryByDoctor,
  addPrescriptionByDoctor,
  addLabOrderByDoctor,
  getMessagesByDoctor,
  sendMessageByDoctor,
};
