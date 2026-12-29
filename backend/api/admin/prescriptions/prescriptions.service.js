const prescriptionsModel = require("./prescriptions.model");
const { createServiceError, parsePagination } = require("../../../utils/serviceHelpers");

const listPrescriptions = async (query) => {
  const { page, limit, offset } = parsePagination(query);
  const { rows, total } = await prescriptionsModel.listPrescriptions({
    status: query.status,
    search: query.search,
    limit,
    offset,
  });

  const prescriptions = rows.map((row) => ({
    ...row,
    flag_summary:
      row.flag_count > 0 ? row.latest_flag_reason || `${row.flag_count} flag(s)` : "No flags",
  }));

  return {
    prescriptions,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
};

const getPrescriptionById = async (prescriptionId) => {
  const prescription = await prescriptionsModel.findPrescriptionById(prescriptionId);
  if (!prescription) {
    throw createServiceError("Prescription not found", 404);
  }

  const [medications, flags, pattern] = await Promise.all([
    prescriptionsModel.getMedicationsForPrescription(prescriptionId),
    prescriptionsModel.getFlagsForPrescription(prescriptionId),
    prescriptionsModel.getProviderPatternStats(prescription.doc_id),
  ]);

  return {
    ...prescription,
    medications,
    flags,
    pattern,
  };
};

const flagPrescription = async (prescriptionId, adminUserId, { reason }) => {
  const existing = await prescriptionsModel.findPrescriptionById(prescriptionId);
  if (!existing) {
    throw createServiceError("Prescription not found", 404);
  }

  await prescriptionsModel.createPrescriptionFlag({
    prescriptionId,
    flaggedBy: adminUserId,
    reason: String(reason).trim(),
  });

  return getPrescriptionById(prescriptionId);
};

module.exports = {
  listPrescriptions,
  getPrescriptionById,
  flagPrescription,
};
