const crypto = require("crypto");
const bcrypt = require("bcrypt");
const authModel = require("./auth.model");
const emailService = require("../../services/email.service");
const jwtService = require("../../services/jwt.service");

const OTP_EXPIRY_MINUTES = 10;
const OTP_MAX_ATTEMPTS = 5;
const OTP_RESEND_COOLDOWN_MS = 60 * 1000;

const createServiceError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  error.status = statusCode;

  return error;
};

const logAuthEvent = (level, event) => {
  const entry = JSON.stringify({ level, event, module: "auth" });
  const write = level === "error" ? console.error : console.warn;

  write(entry);
};

const getDuplicateError = (error) => {
  if (error.code !== "23505") {
    return null;
  }

  const constraint = String(error.constraint || "").toLowerCase();

  if (constraint.includes("email")) {
    return createServiceError("Email is already registered", 409);
  }

  if (constraint.includes("phone")) {
    return createServiceError("Phone number is already registered", 409);
  }

  return createServiceError(
    "An account with these details is already registered",
    409
  );
};

const generateOtp = async (purpose) => {
  const otp = String(crypto.randomInt(0, 1_000_000)).padStart(6, "0");
  const otpHash = await bcrypt.hash(otp, 10);

  return {
    code: otp,
    expiresInMinutes: OTP_EXPIRY_MINUTES,
    data: {
      otp_hash: otpHash,
      purpose,
      expires_at: new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000),
    },
  };
};

const sendOtp = async (user, purpose, otp) => {
  try {
    const send =
      purpose === "verification"
        ? emailService.sendVerificationOtp
        : emailService.sendPasswordResetOtp;
    const result = await send({
      to: user.email,
      otp: otp.code,
      expiresInMinutes: otp.expiresInMinutes,
    });

    return result.sent;
  } catch (_error) {
    // The email service emits a sanitized event and returns no SMTP details.
    logAuthEvent("error", "email.delivery_unavailable");
    return false;
  }
};

const createAndSendOtp = async (user, purpose, resendCooldownMs = 0) => {
  const otp = await generateOtp(purpose);
  const result = await authModel.createOtpForUser({
    userId: user.id,
    email: user.email,
    purpose,
    otpHash: otp.data.otp_hash,
    expiresAt: otp.data.expires_at,
    resendCooldownMs,
  });

  if (result.limited) {
    return false;
  }

  return sendOtp(user, purpose, otp);
};

const findMatchingOtp = async (userId, purpose, submittedOtp) => {
  const otpRecord = await authModel.findLatestOtpByUserAndPurpose(
    userId,
    purpose
  );

  if (
    !otpRecord ||
    otpRecord.is_used ||
    otpRecord.attempt_count >= OTP_MAX_ATTEMPTS ||
    new Date(otpRecord.expires_at).getTime() <= Date.now()
  ) {
    return null;
  }

  const matches = await bcrypt.compare(submittedOtp, otpRecord.otp_hash);

  if (!matches) {
    await authModel.incrementOtpAttempt(otpRecord.id, OTP_MAX_ATTEMPTS);
    return null;
  }

  return otpRecord.id;
};

const registerUser = async (userData) => {
  const { first_name, last_name, phone, email, password, role_id } = userData;

  try {
    const existingEmail = await authModel.findUserByEmail(email);

    if (existingEmail) {
      throw createServiceError("Email is already registered", 409);
    }

    const existingPhone = await authModel.findUserByPhone(phone);

    if (existingPhone) {
      throw createServiceError("Phone number is already registered", 409);
    }

    const allowedRole = await authModel.findAllowedRegistrationRole(role_id);

    if (!allowedRole) {
      throw createServiceError("Invalid registration role", 400);
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const otp = await generateOtp("verification");
    const user = await authModel.createUserWithOtp(
      {
        first_name,
        last_name,
        phone,
        email,
        password: hashedPassword,
        role_id,
      },
      otp.data,
      allowedRole.name
    );
    const emailVerificationEmailSent = await sendOtp(
      user,
      "verification",
      otp
    );

    return { user, emailVerificationEmailSent };
  } catch (error) {
    if (error.statusCode) {
      throw error;
    }

    const duplicateError = getDuplicateError(error);

    if (duplicateError) {
      throw duplicateError;
    }

    logAuthEvent("error", "registration.operation_failure");
    throw createServiceError("Unable to register user", 500);
  }
};

const verifyEmail = async (email, submittedOtp) => {
  const user = await authModel.findUserByEmail(email);

  if (!user || user.is_deleted) {
    throw createServiceError("Invalid or expired verification code", 400);
  }

  if (user.is_email_verified) {
    return { alreadyVerified: true };
  }

  const otpId = await findMatchingOtp(user.id, "verification", submittedOtp);

  if (!otpId) {
    throw createServiceError("Invalid or expired verification code", 400);
  }

  const verified = await authModel.consumeOtpAndVerifyEmail({
    otpId,
    userId: user.id,
    maxAttempts: OTP_MAX_ATTEMPTS,
  });

  if (!verified) {
    throw createServiceError("Invalid or expired verification code", 400);
  }

  return { alreadyVerified: false };
};

const resendVerificationEmail = async (email) => {
  const user = await authModel.findUserByEmail(email);

  if (user && !user.is_deleted && !user.is_email_verified) {
    await createAndSendOtp(user, "verification", OTP_RESEND_COOLDOWN_MS);
  }
};

const requestPasswordReset = async (email) => {
  const user = await authModel.findUserByEmail(email);

  if (user && !user.is_deleted) {
    await createAndSendOtp(user, "password_reset", OTP_RESEND_COOLDOWN_MS);
  }
};

const resetPassword = async (email, submittedOtp, newPassword) => {
  const user = await authModel.findUserByEmail(email);

  if (!user || user.is_deleted) {
    throw createServiceError("Invalid or expired password reset code", 400);
  }

  const otpId = await findMatchingOtp(user.id, "password_reset", submittedOtp);

  if (!otpId) {
    throw createServiceError("Invalid or expired password reset code", 400);
  }

  const passwordHash = await bcrypt.hash(newPassword, 12);
  const updated = await authModel.completePasswordReset({
    otpId,
    userId: user.id,
    passwordHash,
    maxAttempts: OTP_MAX_ATTEMPTS,
  });

  if (!updated) {
    throw createServiceError("Invalid or expired password reset code", 400);
  }
};

const loginUser = async (email, password) => {
  let user;

  try {
    user = await authModel.findUserByLoginEmail(email);
  } catch (_error) {
    logAuthEvent("error", "login.database_failure");
    throw createServiceError("Unable to log in", 500);
  }

  if (!user || user.is_deleted) {
    throw createServiceError("Invalid email or password", 401);
  }

  let isPasswordValid;

  try {
    isPasswordValid = await bcrypt.compare(password, user.password);
  } catch (_error) {
    logAuthEvent("warn", "login.password_hash_invalid");
    throw createServiceError("Invalid email or password", 401);
  }

  if (!isPasswordValid) {
    throw createServiceError("Invalid email or password", 401);
  }

  if (!user.is_email_verified) {
    throw createServiceError("Please verify your email before logging in", 403);
  }

  if (user.status !== "active") {
    logAuthEvent("warn", "login.account_not_active");
    throw createServiceError("Account is inactive or suspended", 403);
  }

  const userDetails = { ...user };
  delete userDetails.password;
  delete userDetails.is_deleted;
  delete userDetails.token_version;

  let token;

  try {
    token = jwtService.signAccessToken(user.id, user.token_version);
  } catch (_error) {
    logAuthEvent("error", "login.token_sign_failure");
    throw createServiceError("Unable to log in", 500);
  }

  return { user: userDetails, token };
};

module.exports = {
  registerUser,
  verifyEmail,
  resendVerificationEmail,
  requestPasswordReset,
  resetPassword,
  loginUser,
};
