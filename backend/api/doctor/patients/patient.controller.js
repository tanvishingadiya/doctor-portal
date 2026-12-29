const { matchedData } = require("express-validator");
const patientService = require("./patient.service");

const listPatients = async (req, res, next) => {
  try {
    const { search = "", allergy = "all", page = 1, limit = 25 } = matchedData(req, { locations: ["query"] });
    const { patients, pagination } = await patientService.listPatients(req.user.id, {
      search, allergy, page, limit,
    });
    return res.json({ success: true, data: patients, pagination });
  } catch (error) {
    return next(error);
  }
};

const getPatient = async (req, res, next) => {
  try {
    const { patientId } = matchedData(req, { locations: ["params"] });
    const patient = await patientService.getPatient(req.user.id, patientId);
    if (!patient) {
      return res.status(404).json({ success: false, message: "Patient not found" });
    }
    return res.json({ success: true, data: patient });
  } catch (error) {
    return next(error);
  }
};

const getAppointmentHistory = async (req, res, next) => {
  try {
    const { patientId } = matchedData(req, { locations: ["params"] });
    const appointments = await patientService.getAppointmentHistory(req.user.id, patientId);
    if (appointments === null) return res.status(404).json({ success: false, message: "Patient not found" });
    return res.json({ success: true, data: appointments });
  } catch (error) {
    return next(error);
  }
};

const getPatientNotes = async (req, res, next) => {
  try {
    const { patientId } = matchedData(req, { locations: ["params"] });
    const notes = await patientService.getPatientNotes(req.user.id, patientId);
    if (notes === null) return res.status(404).json({ success: false, message: "Patient not found" });
    return res.json({ success: true, data: notes });
  } catch (error) { return next(error); }
};

const createPatientNote = async (req, res, next) => {
  try {
    const { patientId } = matchedData(req, { locations: ["params"] });
    const { note } = matchedData(req, { locations: ["body"] });
    const created = await patientService.createPatientNote(req.user.id, patientId, note);
    if (!created) return res.status(404).json({ success: false, message: "Patient not found" });
    return res.status(201).json({ success: true, data: created });
  } catch (error) { return next(error); }
};

module.exports = { listPatients, getPatient, getAppointmentHistory, getPatientNotes, createPatientNote };
