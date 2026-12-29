const service = require("./report.service");

const analytics = async (req, res, next) => {
  try {
    const data = await service.getDoctorAnalytics(req.user, req.query.period || "monthly", {
      page: req.query.page || 1,
      pageSize: req.query.page_size || 10,
    });
    return res.status(200).json({ success: true, data });
  } catch (error) { return next(error); }
};

const exportReport = async (req, res, next) => {
  try {
    const period = req.query.period || "monthly";
    const csv = await service.exportCsv(req.user, period);
    res.type("text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="doctor-report-${period}.csv"`);
    return res.status(200).send(csv);
  } catch (error) { return next(error); }
};

module.exports = { analytics, exportReport };
