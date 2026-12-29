const model = require("./lobby.model");

const fail = (status, message) => Object.assign(new Error(message), { status, statusCode: status });
const list = async (user, date) => {
  if (String(user.roleName).toLowerCase() !== "doctor") throw fail(403, "Doctor access is required");
  const rows = await model.listForDoctor(user.id, date);
  if (rows === null) throw fail(403, "Active doctor profile is required");
  return rows;
};

module.exports = { list, appointmentParticipants: model.appointmentParticipants };
