const express = require("express");
const controller = require("./doctorProfile.controller");
const {
  profileWriteLimiter,
  profileUploadLimiter,
} = require("../../../middleware/rateLimit.middleware");
const {
  authenticate,
  authorizeRoles,
} = require("../../../middleware/auth.middleware");
const {
  documentUpload,
  photoUpload,
} = require("./doctorProfile.upload");

const router = express.Router();

const DOCUMENT_TYPES = new Set([
  "medicalLicense",
  "specialtyCertifications",
  "governmentId",
  "renewalDocuments",
]);

const validateDocumentType = (req, res, next) => {
  if (!DOCUMENT_TYPES.has(req.params.documentType)) {
    return res.status(400).json({
      success: false,
      message: "Unsupported document type.",
    });
  }

  return next();
};

router.use(authenticate, authorizeRoles("Doctor"));

router.get("/", controller.getProfile);
router.patch("/personal", profileWriteLimiter, controller.updatePersonal);
router.patch("/professional", profileWriteLimiter, controller.updateProfessional);
router.patch("/registration", profileWriteLimiter, controller.saveRegistrationDetails);

router.get("/documents", controller.listDocuments);
router.post(
  "/documents/:documentType",
  validateDocumentType,
  profileUploadLimiter,
  documentUpload,
  controller.uploadDocument
);
router.get("/documents/:documentId/download", controller.downloadDocument);
router.delete("/documents/:documentId", profileWriteLimiter, controller.deleteDocument);

router.post("/photo", profileUploadLimiter, photoUpload, controller.uploadPhoto);
router.get("/photo", controller.getPhoto);

router.patch("/security/password", profileWriteLimiter, controller.changePassword);
router.patch("/security/two-factor", profileWriteLimiter, controller.updateTwoFactor);

module.exports = router;
