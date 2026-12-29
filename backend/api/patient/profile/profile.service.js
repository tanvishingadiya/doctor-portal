const profileModel = require("./profile.model");

const getProfile = async (userId) => {
  const profile = await profileModel.getProfileByUserId(userId);
  if (!profile) {
    const error = new Error("Patient profile not found");
    error.statusCode = 404;
    throw error;
  }
  return profile;
};

const updateProfile = async (userId, payload) => {
  const { insurance, ...profile } = payload;
  const updated = await profileModel.updateProfile(userId, profile, insurance);
  if (!updated) {
    const error = new Error("Patient profile not found");
    error.statusCode = 404;
    throw error;
  }
  return updated;
};

module.exports = { getProfile, updateProfile };
