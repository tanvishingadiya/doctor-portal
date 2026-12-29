const reportsService = require("./reports.service");

const respond = (method, message) => async (req, res, next) => {
  try {
    const data = await reportsService[method](
      req.dashboardDateRange || req.query
    );
    return res.status(200).json({ success: true, message, data });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getReports: respond("getReports", "Reports fetched successfully"),
  getSummary: respond("getSummary", "Report summary fetched successfully"),
  getPlatformUsage: respond("getPlatformUsage", "Platform usage fetched successfully"),
  getAppointmentCompletion: respond(
    "getAppointmentCompletion",
    "Appointment completion report fetched successfully"
  ),
  getPerformance: respond("getPerformance", "Performance report fetched successfully"),
};
