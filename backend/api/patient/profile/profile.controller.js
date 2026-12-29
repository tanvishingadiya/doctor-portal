const profileService = require("./profile.service");
const logger = require("../../../utils/logger");

const handleError = (error, next) => {
  logger.error?.("Patient profile request failed", { error: error.message });
  error.status = error.statusCode || error.status || 500;
  next(error);
};

const getProfile = async (req, res, next) => {
  try {
    const data = await profileService.getProfile(req.user.id);
    return res.status(200).json({ success: true, message: "Patient profile retrieved successfully", data });
  } catch (error) { return handleError(error, next); }
};

const updateProfile = async (req, res, next) => {
  try {
    const data = await profileService.updateProfile(req.user.id, req.body);
    return res.status(200).json({ success: true, message: "Patient profile updated successfully", data });
  } catch (error) { return handleError(error, next); }
};

module.exports = { getProfile, updateProfile };
