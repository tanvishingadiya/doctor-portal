const express = require("express");
const router = express.Router();
const controller = require("./support-tickets.controller");
const v = require("./support-tickets.validator");
const { uploadSupportFiles } = require("../../../middleware/upload.middleware");
const { authenticate, authorizeRoles } = require("../../../middleware/auth.middleware");

const OWNER_ROLES = ["patient", "doctor"];
const STAFF_ROLES = ["support", "admin"];

router.use(authenticate);

// Master ticket metadata (categories, statuses, priorities, contact methods)
router.get("/metadata", v.metadataRules, v.validateRequest, controller.metadata);

// ---- Requester routes (Patient & Doctor Portals) ------------------------------------
router.post(
  "/",
  authorizeRoles(...OWNER_ROLES),
  uploadSupportFiles,
  v.createRules,
  v.validateRequest,
  controller.createTicket
);
router.get(
  "/mine",
  authorizeRoles(...OWNER_ROLES),
  v.listRules,
  v.validateRequest,
  controller.listMine
);
router.get(
  "/mine/:ref",
  authorizeRoles(...OWNER_ROLES),
  v.refRule,
  v.validateRequest,
  controller.getMine
);
router.post(
  "/mine/:ref/messages",
  authorizeRoles(...OWNER_ROLES),
  uploadSupportFiles,
  v.messageRules,
  v.validateRequest,
  controller.replyMine
);
router.get(
  "/mine/:ref/attachments/:attachmentId",
  authorizeRoles(...OWNER_ROLES),
  v.attachmentRules,
  v.validateRequest,
  controller.downloadMyAttachment
);

// ---- Support & Admin Portal routes --------------------------------------------------
router.get("/", authorizeRoles(...STAFF_ROLES), v.listRules, v.validateRequest, controller.list);
router.get(
  "/counts",
  authorizeRoles(...STAFF_ROLES),
  v.listRules,
  v.validateRequest,
  controller.counts
);
router.get("/agents", authorizeRoles(...STAFF_ROLES), controller.agents);
router.get("/:ref", authorizeRoles(...STAFF_ROLES), v.refRule, v.validateRequest, controller.getOne);
router.patch("/:ref", authorizeRoles(...STAFF_ROLES), v.updateRules, v.validateRequest, controller.update);
router.patch("/:ref/assign", authorizeRoles("admin"), v.assignRules, v.validateRequest, controller.assign);
router.patch(
  "/:ref/status",
  authorizeRoles(...STAFF_ROLES),
  v.statusRules,
  v.validateRequest,
  controller.updateStatus
);
router.patch(
  "/:ref/approval",
  authorizeRoles("admin"),
  v.approvalRules,
  v.validateRequest,
  controller.approval
);
router.post("/:ref/notes", authorizeRoles(...STAFF_ROLES), v.noteRules, v.validateRequest, controller.addNote);
router.post(
  "/:ref/messages",
  authorizeRoles(...STAFF_ROLES),
  uploadSupportFiles,
  v.messageRules,
  v.validateRequest,
  controller.reply
);
router.get(
  "/:ref/attachments/:attachmentId",
  authorizeRoles(...STAFF_ROLES),
  v.attachmentRules,
  v.validateRequest,
  controller.downloadAttachment
);

module.exports = router;
