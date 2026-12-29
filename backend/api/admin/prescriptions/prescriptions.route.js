const express = require("express");
const router = express.Router();

const prescriptionsController = require("./prescriptions.controller");
const {
  authenticate,
  authorizeRoles,
} = require("../../../middleware/auth.middleware");
const {
  validateRequest,
  prescriptionIdParamValidator,
  listPrescriptionsValidator,
  flagPrescriptionValidator,
} = require("./prescriptions.validator");

router.use(authenticate, authorizeRoles("Admin"));

router.get(
  "/",
  listPrescriptionsValidator,
  validateRequest,
  prescriptionsController.listPrescriptions
);

router.get(
  "/:id",
  prescriptionIdParamValidator,
  validateRequest,
  prescriptionsController.getPrescriptionById
);

router.patch(
  "/:id/flag",
  flagPrescriptionValidator,
  validateRequest,
  prescriptionsController.flagPrescription
);

router.post(
  "/:id/flag",
  flagPrescriptionValidator,
  validateRequest,
  prescriptionsController.flagPrescription
);

module.exports = router;
