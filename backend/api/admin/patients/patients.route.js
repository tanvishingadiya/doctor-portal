const express = require("express");
const router = express.Router();

const patientsController = require("./patients.controller");
const {
  authenticate,
  authorizeRoles,
} = require("../../../middleware/auth.middleware");
const {
  validateRequest,
  patientIdParamValidator,
  listPatientsValidator,
  createPatientValidator,
  updatePatientValidator,
  updatePatientStatusValidator,
} = require("./patients.validator");

router.use(authenticate, authorizeRoles("Admin"));

router.get(
  "/",
  listPatientsValidator,
  validateRequest,
  patientsController.listPatients
);

router.get(
  "/:patientId",
  patientIdParamValidator,
  validateRequest,
  patientsController.getPatientById
);

router.post(
  "/",
  createPatientValidator,
  validateRequest,
  patientsController.createPatient
);

router.put(
  "/:patientId",
  updatePatientValidator,
  validateRequest,
  patientsController.updatePatient
);

router.patch(
  "/:patientId/status",
  updatePatientStatusValidator,
  validateRequest,
  patientsController.updatePatientStatus
);

router.delete(
  "/:patientId",
  patientIdParamValidator,
  validateRequest,
  patientsController.deletePatient
);

module.exports = router;
