const express = require("express");
const { authenticate, authorizeRoles } = require("../../../middleware/auth.middleware");
const { listPatients, getPatient, getAppointmentHistory, getPatientNotes, createPatientNote } = require("./patient.controller");
const { listValidator, patientIdValidator, patientNoteValidator, validate } = require("./patient.validator");

const router = express.Router();

router.use(authenticate, authorizeRoles("Doctor"));
router.use("/:patientId/reports", require("./reports.route"));
router.get("/", listValidator, validate, listPatients);
router.put("/:patientId/allergies", patientIdValidator, validate, require("./patient.controller").updateAllergies);
router.get("/:patientId/appointments", patientIdValidator, validate, getAppointmentHistory);
router.get("/:patientId/notes", patientIdValidator, validate, getPatientNotes);
router.post("/:patientId/notes", patientIdValidator, patientNoteValidator, validate, createPatientNote);
router.get("/:patientId", patientIdValidator, validate, getPatient);

module.exports = router;
