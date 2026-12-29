const authService = require("./auth.service");

const register = async (req, res, next) => {
  try {
    const { user, emailVerificationEmailSent } = await authService.registerUser(
      req.body
    );

    return res.status(201).json({
      success: true,
      message: "Registration completed",
      data: user,
      emailVerificationEmailSent,
    });
  } catch (error) {
    return next(error);
  }
};

const verifyEmail = async (req, res, next) => {
  try {
    const { alreadyVerified } = await authService.verifyEmail(
      req.body.email,
      req.body.otp
    );

    return res.status(200).json({
      success: true,
      message: alreadyVerified
        ? "Email is already verified"
        : "Email verified successfully",
    });
  } catch (error) {
    return next(error);
  }
};

const resendVerificationEmail = async (req, res, next) => {
  try {
    await authService.resendVerificationEmail(req.body.email);

    return res.status(200).json({
      success: true,
      message: "If this account needs verification, a code will be sent",
    });
  } catch (error) {
    return next(error);
  }
};

const requestPasswordReset = async (req, res, next) => {
  try {
    await authService.requestPasswordReset(req.body.email);

    return res.status(200).json({
      success: true,
      message: "If the account exists, a password reset code will be sent",
    });
  } catch (error) {
    return next(error);
  }
};

const resetPassword = async (req, res, next) => {
  try {
    const { email, otp, new_password } = req.body;
    await authService.resetPassword(email, otp, new_password);

    return res.status(200).json({
      success: true,
      message: "Password reset successfully",
    });
  } catch (error) {
    return next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const { user, token } = await authService.loginUser(email, password);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: user,
      token,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  register,
  verifyEmail,
  resendVerificationEmail,
  requestPasswordReset,
  resetPassword,
  login,
};
