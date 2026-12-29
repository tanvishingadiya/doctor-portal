const express = require("express");
const router = express.Router();
const controller = require("./compliance.controller");
const validators = require("./compliance.validator");
const { authenticate, authorizeRoles } = require("../../../middleware/auth.middleware");

router.use(authenticate, authorizeRoles("Admin"));
router.get("/summary", controller.summary);
router.get("/licenses", validators.listQuery, validators.validateRequest, controller.licenses);
router.get("/licenses/:id", validators.idParam, validators.validateRequest, controller.license);
router.get("/consent-logs", validators.consentQuery, validators.validateRequest, controller.consents);
router.get("/consent-logs/:id", validators.idParam, validators.validateRequest, controller.consent);
router.get("/expiry-tracking", validators.listQuery, validators.validateRequest, controller.expiry);
router.get("/expiry-tracking/:id", validators.idParam, validators.validateRequest, controller.expiryDetail);
router.post("/licenses/:id/suspend", validators.idParam, validators.validateRequest, controller.suspend);
router.post("/licenses/:id/reminder", validators.idParam, validators.validateRequest, controller.reminder);
router.get("/audit-logs", validators.listQuery, validators.validateRequest, controller.audits);
router.get("/audit-logs/:id", validators.idParam, validators.validateRequest, controller.audit);
module.exports = router;
