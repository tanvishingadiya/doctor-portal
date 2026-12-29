const { matchedData } = require("express-validator");
const patientService = require("./patient.service");
const patientModel = require("./patient.model");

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

module.exports.updateAllergies = async (req, res, next) => {
  try {
    const { original, entries } = req.body || {};
    const validName = name => typeof name === "string" && name.trim() && name.length <= 120;
    if (!Array.isArray(original) || !original.every(validName) || new Set(original).size !== original.length ||
        !Array.isArray(entries) || !entries.every(e => validName(e?.name) &&
          (e.previous === null || original.includes(e.previous)))) {
      return res.status(400).json({ message: "Provide valid allergy names up to 120 characters." });
    }
    const names = entries.map(e => e.name.trim().toLowerCase());
    const previous = entries.map(e => e.previous).filter(Boolean);
    if (names.includes("none") || new Set(names).size !== names.length || new Set(previous).size !== previous.length) {
      return res.status(400).json({ message: "Remove duplicates. For no allergies, remove all rows." });
    }
    const data = await patientModel.updateAllergies(req.user.id, Number(req.params.patientId), original,
      entries.map(e => ({ previous: e.previous, name: e.name.trim() })));
    if (data === null) return res.status(404).json({ message: "Patient not found" });
    if (data === false) return res.status(409).json({ message: "Allergies changed. Cancel and reopen Edit to review the latest list." });
    return res.json({ success: true, data });
  } catch (error) { return next(error); }
};
