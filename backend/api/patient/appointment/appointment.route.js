const express = require("express");
const router = express.Router();

const controller = require("./appointment.controller");
const { authenticate, authorizeRoles } = require("../../../middleware/auth.middleware");
const {
  validateRequest,
  idParamValidator,
  listValidator,
  bookAppointmentValidator,
  previewCouponValidator,
  pricingValidator,
  lobbyValidator,
  consultationValidator,
  rescheduleValidator,
  addAttachmentValidator,
  messageValidator,
  doctorStatusValidator,
  doctorSummaryValidator,
  doctorPrescriptionValidator,
  doctorLabOrderValidator,
} = require("./appointment.validator");

// STEP 1: Every route in this file requires a valid JWT login token
router.use(authenticate);

// ==========================================
// STEP 2: DOCTOR ROUTES (keep before "/:id" routes!)
// ==========================================
router.get(
  "/doctor/list",
  authorizeRoles("Doctor"),
  controller.listDoctorAppointments
);
router.patch(
  "/doctor/:id/status",
  authorizeRoles("Doctor"),
  doctorStatusValidator,
  validateRequest,
  controller.updateStatusByDoctor
);
router.patch(
  "/doctor/:id/summary",
  authorizeRoles("Doctor"),
  doctorSummaryValidator,
  validateRequest,
  controller.updateVisitSummaryByDoctor
);
router.post(
  "/doctor/:id/prescription",
  authorizeRoles("Doctor"),
  doctorPrescriptionValidator,
  validateRequest,
  controller.addPrescriptionByDoctor
);
router.post(
  "/doctor/:id/lab-order",
  authorizeRoles("Doctor"),
  doctorLabOrderValidator,
  validateRequest,
  controller.addLabOrderByDoctor
);
router.get(
  "/doctor/:id/messages",
  authorizeRoles("Doctor"),
  idParamValidator,
  validateRequest,
  controller.getMessagesByDoctor
);
router.post(
  "/doctor/:id/messages",
  authorizeRoles("Doctor"),
  messageValidator,
  validateRequest,
  controller.sendMessageByDoctor
);

// ==========================================
// STEP 3: PATIENT ROUTES (List, Booking, Details)
// ==========================================
router.get(
  "/",
  authorizeRoles("Patient"),
  listValidator,
  validateRequest,
  controller.listAppointments
);
router.post(
  "/",
  authorizeRoles("Patient"),
  bookAppointmentValidator,
  validateRequest,
  controller.bookAppointment
);

router.post(
  "/:id/apply-coupon",
  authorizeRoles("Patient"),
  previewCouponValidator,
  validateRequest,
  controller.previewCoupon
);
router.patch(
  "/:id/pricing",
  authorizeRoles("Patient"),
  pricingValidator,
  validateRequest,
  controller.updatePricingAndConfirm
);
router.patch(
  "/:id/lobby",
  authorizeRoles("Patient"),
  lobbyValidator,
  validateRequest,
  controller.updateLobbyStatus
);
router.patch(
  "/:id/consultation",
  authorizeRoles("Patient"),
  consultationValidator,
  validateRequest,
  controller.updateConsultation
);
router.patch(
  "/:id/reschedule",
  authorizeRoles("Patient"),
  rescheduleValidator,
  validateRequest,
  controller.rescheduleAppointment
);
router.patch(
  "/:id/cancel",
  authorizeRoles("Patient"),
  idParamValidator,
  validateRequest,
  controller.cancelAppointment
);

router.get(
  "/:id",
  authorizeRoles("Patient"),
  idParamValidator,
  validateRequest,
  controller.getAppointmentDetails
);
router.get(
  "/:id/prescription",
  authorizeRoles("Patient"),
  idParamValidator,
  validateRequest,
  controller.getPrescriptions
);
router.get(
  "/:id/lab-orders",
  authorizeRoles("Patient"),
  idParamValidator,
  validateRequest,
  controller.getLabOrders
);
router.get(
  "/:id/attachments",
  authorizeRoles("Patient"),
  idParamValidator,
  validateRequest,
  controller.getAttachments
);
router.post(
  "/:id/attachments",
  authorizeRoles("Patient"),
  addAttachmentValidator,
  validateRequest,
  controller.addAttachment
);
router.get(
  "/:id/invoice",
  authorizeRoles("Patient"),
  idParamValidator,
  validateRequest,
  controller.getInvoices
);
router.get(
  "/:id/messages",
  authorizeRoles("Patient"),
  idParamValidator,
  validateRequest,
  controller.getMessages
);
router.post(
  "/:id/messages",
  authorizeRoles("Patient"),
  messageValidator,
  validateRequest,
  controller.sendMessage
);

module.exports = router;
