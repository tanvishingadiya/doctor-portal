const express = require("express");
const { authenticate, authorizeRoles } = require("../../../middleware/auth.middleware");
const profileController = require("./profile.controller");
const { updateProfileValidator, validateRequest } = require("./profile.validator");

const router = express.Router();
router.use(authenticate, authorizeRoles("Patient"));
router.get("/", profileController.getProfile);
router.patch("/", updateProfileValidator, validateRequest, profileController.updateProfile);
module.exports = router;
