const express = require("express");
const router = express.Router();

const providersController = require("./providers.controller");
const {
  authenticate,
  authorizeRoles,
} = require("../../../middleware/auth.middleware");
const { uploadProviderDocuments } = require("../../../middleware/upload.middleware");
const {
  validateRequest,
  docIdParamValidator,
  listProvidersValidator,
  createProviderValidator,
  updateProviderValidator,
  updateProviderStatusValidator,
} = require("./providers.validator");

router.use(authenticate, authorizeRoles("Admin"));

router.get(
  "/",
  listProvidersValidator,
  validateRequest,
  providersController.listProviders
);

router.get(
  "/:docId",
  docIdParamValidator,
  validateRequest,
  providersController.getProviderById
);

router.post(
  "/",
  uploadProviderDocuments,
  createProviderValidator,
  validateRequest,
  providersController.createProvider
);

router.put(
  "/:docId",
  uploadProviderDocuments,
  updateProviderValidator,
  validateRequest,
  providersController.updateProvider
);

router.patch(
  "/:docId/status",
  updateProviderStatusValidator,
  validateRequest,
  providersController.updateProviderStatus
);

router.delete(
  "/:docId",
  docIdParamValidator,
  validateRequest,
  providersController.deleteProvider
);

module.exports = router;
