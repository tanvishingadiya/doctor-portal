const patientsService = require("./patients.service");
const { logAdminAction } = require("../../../utils/auditLogger");

const listPatients = async (req, res, next) => {
  try {
    const result = await patientsService.listPatients(req.query);
    return res.status(200).json({
      success: true,
      message: "Patients fetched successfully",
      data: result.patients,
      pagination: result.pagination,
    });
  } catch (error) {
    return next(error);
  }
};

const getPatientById = async (req, res, next) => {
  try {
    const patient = await patientsService.getPatientById(req.params.patientId);
    return res.status(200).json({
      success: true,
      message: "Patient details fetched successfully",
      data: patient,
    });
  } catch (error) {
    return next(error);
  }
};

const createPatient = async (req, res, next) => {
  try {
    const patient = await patientsService.createPatient(req.body);
    return res.status(201).json({
      success: true,
      message: "Patient created successfully",
      data: patient,
    });
  } catch (error) {
    return next(error);
  }
};

const updatePatient = async (req, res, next) => {
  try {
    const patient = await patientsService.updatePatient(
      req.params.patientId,
      req.body
    );
    return res.status(200).json({
      success: true,
      message: "Patient updated successfully",
      data: patient,
    });
  } catch (error) {
    return next(error);
  }
};

const updatePatientStatus = async (req, res, next) => {
  try {
    const patient = await patientsService.updatePatientStatus(
      req.params.patientId,
      req.body
    );
    await logAdminAction({
      req,
      action: `Patient Status Updated (${patient.status})`,
      category: patient.status === "suspended" ? "Suspension" : "Admin Action",
      targetType: "patient",
      targetId: patient.patient_id,
      details: {
        patient: `${patient.first_name} ${patient.last_name}`,
        updatedStatus: patient.status,
      },
    });
    return res.status(200).json({
      success: true,
      message: "Patient status updated successfully",
      data: patient,
    });
  } catch (error) {
    return next(error);
  }
};

const deletePatient = async (req, res, next) => {
  try {
    const result = await patientsService.deletePatient(req.params.patientId);
    return res.status(200).json({
      success: true,
      message: "Patient deleted successfully",
      data: result,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  listPatients,
  getPatientById,
  createPatient,
  updatePatient,
  updatePatientStatus,
  deletePatient,
};
