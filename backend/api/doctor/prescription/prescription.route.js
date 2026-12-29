const express = require("express");
const { authenticate, authorizeRoles } = require("../../../middleware/auth.middleware");
const controller = require("./prescription.controller");
const validator = require("./prescription.validator");
const { reportUpload } = require("./prescription.upload");

const router = express.Router();
router.use(authenticate, authorizeRoles("Doctor"));

router.get("/patients", validator.patientList, controller.listPatients);
router.get("/patients/:patientId", validator.validate(validator.idRules, []), controller.getPatient);
router.get("/patients/:patientId/prescriptions", validator.validate(validator.idRules, []), controller.listPrescriptions);
router.post("/patients/:patientId/prescriptions", validator.validate(validator.idRules, []).concat(validator.diagnosis), controller.createPrescription);
router.put("/patients/:patientId/prescription", validator.validate(validator.idRules, []).concat(validator.diagnosis), controller.saveCurrentPrescription);
router.get("/patients/:patientId/medications", validator.validate(validator.idRules, []), controller.getMedications);
router.post("/patients/:patientId/medications", validator.validate(validator.idRules, []).concat(validator.medication), controller.addPatientMedication);
router.delete("/patients/:patientId/medications/:medicationId", validator.validate(validator.idRules, []), controller.removePatientMedication);
router.get("/patients/:patientId/safety", validator.validate(validator.idRules, []), controller.getSafety);
router.get("/patients/:patientId/lab-orders", validator.validate(validator.idRules, []), controller.getLabOrders);
router.post("/patients/:patientId/lab-orders", validator.validate(validator.idRules, []).concat(validator.labOrder), controller.createLabOrder);

router.patch("/prescriptions/:prescriptionId", validator.validate(validator.idRules, []).concat(validator.diagnosisPatch), controller.updatePrescription);
router.post("/prescriptions/:prescriptionId/medications", validator.validate(validator.idRules, []).concat(validator.medication), controller.addMedication);
router.delete("/prescriptions/:prescriptionId/medications/:medicationId", validator.validate(validator.idRules, []), controller.removeMedication);

router.get("/lab-orders/:labOrderId", validator.validate(validator.idRules, []), controller.getLabOrder);
router.get("/lab-orders/:labOrderId/tracking", validator.validate(validator.idRules, []), controller.getLabTracking);
router.patch("/lab-orders/:labOrderId/status", validator.validate(validator.idRules, []).concat(validator.labStatus), controller.updateLabStatus);
router.post("/lab-orders/:labOrderId/report", validator.validate(validator.idRules, []), reportUpload, controller.uploadLabReport);
router.get("/lab-orders/:labOrderId/report", validator.validate(validator.idRules, []), controller.downloadLabReport);

module.exports = router;
