const express = require("express");
const router = express.Router();

const authController = require("./auth.controller");
const { authenticate, authorizeRoles } = require("../../middleware/auth.middleware");

const {
  registerValidator,
  loginValidator,
  verifyEmailValidator,
  resendVerificationValidator,
  forgotPasswordValidator,
  resetPasswordValidator,
  validateRequest,
} = require("./auth.validator");

// Registration
router.post(
  "/register",
  registerValidator,
  validateRequest,
  authController.register
);

// Password Login
router.post(
  "/login",
  loginValidator,
  validateRequest,
  authController.login
);

router.post(
  "/verify-email",
  verifyEmailValidator,
  validateRequest,
  authController.verifyEmail
);

router.post(
  "/resend-verification",
  resendVerificationValidator,
  validateRequest,
  authController.resendVerificationEmail
);

router.post(
  "/forgot-password",
  forgotPasswordValidator,
  validateRequest,
  authController.requestPasswordReset
);

router.post(
  "/reset-password",
  resetPasswordValidator,
  validateRequest,
  authController.resetPassword
);

router.get("/protected", authenticate, (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Authentication successful",
    data: req.user,
  });
});

router.get(
  "/protected/admin",
  authenticate,
  authorizeRoles("Admin"),
  (req, res) => {
    return res.status(200).json({
      success: true,
      message: "Role authorization successful",
      data: req.user,
    });
  }
);

module.exports = router;
