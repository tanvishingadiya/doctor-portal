const prescriptionsService = require("./prescriptions.service");
const { logAdminAction } = require("../../../utils/auditLogger");

const listPrescriptions = async (req, res, next) => {
  try {
    const result = await prescriptionsService.listPrescriptions(req.query);
    return res.status(200).json({
      success: true,
      message: "Prescriptions fetched successfully",
      data: result.prescriptions,
      pagination: result.pagination,
    });
  } catch (error) {
    return next(error);
  }
};

const getPrescriptionById = async (req, res, next) => {
  try {
    const prescription = await prescriptionsService.getPrescriptionById(req.params.id);
    return res.status(200).json({
      success: true,
      message: "Prescription details fetched successfully",
      data: prescription,
    });
  } catch (error) {
    return next(error);
  }
};

const flagPrescription = async (req, res, next) => {
  try {
    const prescription = await prescriptionsService.flagPrescription(
      req.params.id,
      req.user.id,
      req.body
    );
    await logAdminAction({
      req,
      action: "Prescription Flagged",
      category: "Admin Action",
      targetType: "prescription",
      targetId: prescription.prescription_id,
      details: { rxCode: prescription.rx_code, reason: req.body.reason },
    });
    return res.status(200).json({
      success: true,
      message: "Prescription flagged successfully",
      data: prescription,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  listPrescriptions,
  getPrescriptionById,
  flagPrescription,
};
