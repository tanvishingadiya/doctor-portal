const service = require("./settings.service");
const respond = (fn, message) => async (req, res, next) => {
  try { const data = await fn(req); return res.json({ success: true, message, data }); }
  catch (error) { return next(error); }
};
const notFoundIfEmpty = async (req) => { const data = await service.getCompliance(req.params.countryCode); if (!data) { const error = new Error("Country compliance settings not found"); error.status = 404; throw error; } return data; };
module.exports = {
  get: respond(() => service.getSettings(), "Settings fetched successfully"),
  patch: (section) => respond((req) => service.patchSection(section, req.body), "Settings updated successfully"),
  getCompliance: respond(notFoundIfEmpty, "Country compliance settings fetched successfully"),
  putCompliance: respond((req) => service.putCompliance(req.params.countryCode, req.body.configuration), "Country compliance settings saved successfully"),
  getPreferences: respond((req) => service.getPreferences(req.user.id), "Personal preferences fetched successfully"),
  patchPreferences: respond((req) => service.updatePreferences(req.user.id, req.body), "Personal preferences updated successfully"),
};
