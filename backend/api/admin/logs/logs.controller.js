const logsService = require("./logs.service");

const listLogs = async (req, res, next) => {
  try {
    const result = await logsService.listLogs(req.query);
    return res.status(200).json({
      success: true,
      message: "Audit logs fetched successfully",
      data: result.logs,
      pagination: result.pagination,
    });
  } catch (error) {
    return next(error);
  }
};

const getLogById = async (req, res, next) => {
  try {
    const log = await logsService.getLogById(req.params.id);
    return res.status(200).json({
      success: true,
      message: "Audit log details fetched successfully",
      data: log,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  listLogs,
  getLogById,
};
