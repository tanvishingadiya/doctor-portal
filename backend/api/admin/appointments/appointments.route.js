const express = require("express");
const router = express.Router();

const appointmentsController = require("./appointments.controller");
const {
  authenticate,
  authorizeRoles,
} = require("../../../middleware/auth.middleware");
const {
  validateRequest,
  appointmentIdParamValidator,
  listAppointmentsValidator,
  createAppointmentValidator,
  updateAppointmentValidator,
  cancelAppointmentValidator,
} = require("./appointments.validator");

router.use(authenticate, authorizeRoles("Admin"));

router.get(
  "/",
  listAppointmentsValidator,
  validateRequest,
  appointmentsController.listAppointments
);

router.get(
  "/:id",
  appointmentIdParamValidator,
  validateRequest,
  appointmentsController.getAppointmentById
);

router.post(
  "/",
  createAppointmentValidator,
  validateRequest,
  appointmentsController.createAppointment
);

router.patch(
  "/:id",
  updateAppointmentValidator,
  validateRequest,
  appointmentsController.updateAppointment
);

router.patch(
  "/:id/cancel",
  cancelAppointmentValidator,
  validateRequest,
  appointmentsController.cancelAppointment
);

module.exports = router;
