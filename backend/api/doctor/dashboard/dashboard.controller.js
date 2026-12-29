const dashboardService = require("./dashboard.service");

const getDashboard = async (req, res, next) => {
  try {
    const data = await dashboardService.getDashboard(req.user);
    return res.json({ success: true, data });
  } catch (error) {
    return next(error);
  }
};

module.exports = { getDashboard };
