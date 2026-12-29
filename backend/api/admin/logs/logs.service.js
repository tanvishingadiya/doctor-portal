const logsModel = require("./logs.model");
const { createServiceError, parsePagination } = require("../../../utils/serviceHelpers");

const listLogs = async (query) => {
  const { page, limit, offset } = parsePagination(query);
  const { rows, total } = await logsModel.listLogs({
    category: query.category,
    search: query.search,
    limit,
    offset,
  });

  return {
    logs: rows,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
};

const getLogById = async (id) => {
  const log = await logsModel.findLogById(id);
  if (!log) {
    throw createServiceError("Audit log not found", 404);
  }
  return log;
};

module.exports = {
  listLogs,
  getLogById,
};
