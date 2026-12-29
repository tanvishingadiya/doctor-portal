const providersService = require("./providers.service");
const { logAdminAction } = require("../../../utils/auditLogger");

const listProviders = async (req, res, next) => {
  try {
    const result = await providersService.listProviders(req.query);
    return res.status(200).json({
      success: true,
      message: "Providers fetched successfully",
      data: result.providers,
      pagination: result.pagination,
    });
  } catch (error) {
    return next(error);
  }
};

const getProviderById = async (req, res, next) => {
  try {
    const provider = await providersService.getProviderById(req.params.docId);
    return res.status(200).json({
      success: true,
      message: "Provider details fetched successfully",
      data: provider,
    });
  } catch (error) {
    return next(error);
  }
};

const createProvider = async (req, res, next) => {
  try {
    const provider = await providersService.createProvider(req.body, req.files);
    return res.status(201).json({
      success: true,
      message: "Provider created successfully",
      data: provider,
    });
  } catch (error) {
    return next(error);
  }
};

const updateProvider = async (req, res, next) => {
  try {
    const provider = await providersService.updateProvider(
      req.params.docId,
      req.body,
      req.files
    );
    return res.status(200).json({
      success: true,
      message: "Provider updated successfully",
      data: provider,
    });
  } catch (error) {
    return next(error);
  }
};

const updateProviderStatus = async (req, res, next) => {
  try {
    const provider = await providersService.updateProviderStatus(
      req.params.docId,
      req.body
    );
    await logAdminAction({
      req,
      action: `Provider ${provider.status === "active" ? "Approved" : provider.status}`,
      category: provider.status === "suspended" ? "Suspension" : "Provider Action",
      targetType: "doctor",
      targetId: provider.doc_id,
      details: {
        provider: `Dr. ${provider.first_name} ${provider.last_name}`,
        licenseId: provider.license_number,
        updatedStatus: provider.status,
      },
    });
    return res.status(200).json({
      success: true,
      message: "Provider status updated successfully",
      data: provider,
    });
  } catch (error) {
    return next(error);
  }
};

const deleteProvider = async (req, res, next) => {
  try {
    const result = await providersService.deleteProvider(req.params.docId);
    return res.status(200).json({
      success: true,
      message: "Provider deleted successfully",
      data: result,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  listProviders,
  getProviderById,
  createProvider,
  updateProvider,
  updateProviderStatus,
  deleteProvider,
};
