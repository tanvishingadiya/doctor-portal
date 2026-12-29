const appointmentsService = require("./appointments.service");
const { logAdminAction } = require("../../../utils/auditLogger");

const listAppointments = async (req, res, next) => {
  try {
    const result = await appointmentsService.listAppointments(req.query);
    return res.status(200).json({
      success: true,
      message: "Appointments fetched successfully",
      data: result.appointments,
      pagination: result.pagination,
    });
  } catch (error) {
    return next(error);
  }
};

const getAppointmentById = async (req, res, next) => {
  try {
    const appointment = await appointmentsService.getAppointmentById(req.params.id);
    return res.status(200).json({
      success: true,
      message: "Appointment details fetched successfully",
      data: appointment,
    });
  } catch (error) {
    return next(error);
  }
};

const createAppointment = async (req, res, next) => {
  try {
    const appointment = await appointmentsService.createAppointment(req.body);
    return res.status(201).json({
      success: true,
      message: "Appointment created successfully",
      data: appointment,
    });
  } catch (error) {
    return next(error);
  }
};

const updateAppointment = async (req, res, next) => {
  try {
    const appointment = await appointmentsService.updateAppointment(
      req.params.id,
      req.body
    );
    return res.status(200).json({
      success: true,
      message: "Appointment updated successfully",
      data: appointment,
    });
  } catch (error) {
    return next(error);
  }
};

const cancelAppointment = async (req, res, next) => {
  try {
    const appointment = await appointmentsService.cancelAppointment(
      req.params.id,
      req.user.id,
      req.body
    );
    await logAdminAction({
      req,
      action: "Appointment Cancelled",
      category: "Admin Action",
      targetType: "appointment",
      targetId: appointment.id,
      details: {
        appointmentCode: appointment.appointment_code,
        reason: appointment.cancellation_reason,
      },
    });
    return res.status(200).json({
      success: true,
      message: "Appointment cancelled successfully",
      data: appointment,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  listAppointments,
  getAppointmentById,
  createAppointment,
  updateAppointment,
  cancelAppointment,
};
