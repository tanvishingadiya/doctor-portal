const dashboardService = require("./dashboard.service");

const respond = (method, message) => async (req, res, next) => {
  try {
    const data = await dashboardService[method](req.dashboardDateRange || req.query);
    return res.status(200).json({ success: true, message, data });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getDashboard: respond("getDashboard", "Dashboard data fetched successfully"),
  getSummary: respond("getSummary", "Dashboard summary fetched successfully"),
  getConsultations: respond("getConsultations", "Consultation analytics fetched successfully"),
  getRegistrations: respond("getRegistrations", "Registration analytics fetched successfully"),
  getAppointmentTrends: respond("getAppointmentTrends", "Appointment trends fetched successfully"),
  getActiveUsers: respond("getActiveUsers", "Active user analytics fetched successfully"),
  getPendingActions: respond("getPendingActions", "Pending actions fetched successfully"),
  getSystemAlerts: respond("getSystemAlerts", "System alerts fetched successfully"),
};
