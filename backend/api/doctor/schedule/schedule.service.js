const scheduleModel = require("./schedule.model");

const resolveDoctorId = async (userId) => {
  const doctor = await scheduleModel.findDoctorByUserId(userId);
  if (!doctor) {
    const error = new Error("Doctor profile not found");
    error.status = 403;
    throw error;
  }
  return doctor.doc_id;
};

const createRule = async (userId, rule) =>
  scheduleModel.insertRule(await resolveDoctorId(userId), rule);

const listRules = async (userId) =>
  scheduleModel.listRules(await resolveDoctorId(userId));


const changeRule = async (userId, id, rule) => {
  const doctorId = await resolveDoctorId(userId);
  const result = rule
    ? await scheduleModel.updateRule(doctorId, id, rule)
    : await scheduleModel.deleteRule(doctorId, id);
  if (!result) {
    const error = new Error("Schedule rule not found");
    error.status = 404;
    throw error;
  }
  return result;
};

module.exports = { createRule, listRules, changeRule };
