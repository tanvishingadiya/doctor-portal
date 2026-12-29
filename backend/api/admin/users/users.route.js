const express = require("express");
const router = express.Router();

const usersController = require("./users.controller");
const {
  authenticate,
  authorizeRoles,
} = require("../../../middleware/auth.middleware");
const {
  validateRequest,
  adminIdParamValidator,
  listAdminUsersValidator,
  createAdminUserValidator,
  updatePermissionsValidator,
  updateStatusValidator,
} = require("./users.validator");

router.use(authenticate, authorizeRoles("Admin"));

router.get("/", listAdminUsersValidator, validateRequest, usersController.listAdminUsers);
router.get("/:id", adminIdParamValidator, validateRequest, usersController.getAdminUserById);
router.post("/", createAdminUserValidator, validateRequest, usersController.createAdminUser);
router.patch("/:id/permissions", updatePermissionsValidator, validateRequest, usersController.updateAdminPermissions);
router.patch("/:id/status", updateStatusValidator, validateRequest, usersController.updateAdminStatus);

module.exports = router;
