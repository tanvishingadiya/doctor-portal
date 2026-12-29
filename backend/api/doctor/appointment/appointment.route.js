const express = require("express");
const { authenticate, authorizeRoles } = require("../../../middleware/auth.middleware");
const controller = require("./appointment.controller");
const validator = require("./appointment.validator");

const router = express.Router();

router.use(authenticate, authorizeRoles("Doctor"));

router.get("/", validator.listValidator, validator.validate(["query"]), controller.list);
router.get("/:appointmentId/messages", validator.idValidator, validator.validate(["params"]), controller.listMessages);
router.post("/:appointmentId/messages", validator.messageValidator, validator.validate(["params", "body"]), controller.addMessage);
router.post("/:appointmentId/accept", validator.idValidator, validator.validate(["params"]), controller.accept);
router.post("/:appointmentId/reject", validator.rejectValidator, validator.validate(["params", "body"]), controller.reject);
router.post("/:appointmentId/request-info", validator.messageValidator, validator.validate(["params", "body"]), controller.requestInfo);
router.post("/:appointmentId/cancel", validator.cancelValidator, validator.validate(["params", "body"]), controller.cancel);
router.patch("/:appointmentId/reschedule", validator.rescheduleValidator, validator.validate(["params", "body"]), controller.reschedule);
router.post("/:appointmentId/complete", validator.idValidator, validator.validate(["params"]), controller.complete);
router.post("/:appointmentId/start", validator.idValidator, validator.validate(["params"]), controller.start);
router.patch("/:appointmentId/notes", validator.idValidator, validator.validate(["params"]), controller.updateNotes);
router.post("/:appointmentId/no-show", validator.idValidator, validator.validate(["params"]), controller.noShow);
router.get("/:appointmentId", validator.idValidator, validator.validate(["params"]), controller.getById);

module.exports = router;
