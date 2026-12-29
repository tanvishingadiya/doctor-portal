const express = require("express");
const router = express.Router();

const profileController = require("./profile.controller");
const { authenticate } = require("../../middleware/auth.middleware");
const { validateRequest, updateProfileValidator } = require("./profile.validator");

router.use(authenticate);

router.get("/", profileController.getProfile);
router.put("/", updateProfileValidator, validateRequest, profileController.updateProfile);
router.patch("/", updateProfileValidator, validateRequest, profileController.updateProfile);

module.exports = router;
