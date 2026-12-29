const usersService = require("./users.service");
const { logAdminAction } = require("../../../utils/auditLogger");

const listAdminUsers = async (req, res, next) => {
  try {
    const result = await usersService.listAdminUsers(req.query);
    return res.status(200).json({
      success: true,
      message: "Admin users fetched successfully",
      data: result.users,
      pagination: result.pagination,
    });
  } catch (error) {
    return next(error);
  }
};

const getAdminUserById = async (req, res, next) => {
  try {
    const user = await usersService.getAdminUserById(req.params.id);
    return res.status(200).json({
      success: true,
      message: "Admin user details fetched successfully",
      data: user,
    });
  } catch (error) {
    return next(error);
  }
};

const createAdminUser = async (req, res, next) => {
  try {
    const user = await usersService.createAdminUser(req.body);
    await logAdminAction({
      req,
      action: "Admin User Created",
      category: "Admin Action",
      targetType: "admin",
      targetId: user.admin_id || user.user_id,
      details: { email: user.email, role: user.admin_role },
    });
    return res.status(201).json({
      success: true,
      message: "Admin user created successfully",
      data: user,
    });
  } catch (error) {
    return next(error);
  }
};

const updateAdminPermissions = async (req, res, next) => {
  try {
    const user = await usersService.updateAdminPermissions(req.params.id, req.body);
    await logAdminAction({
      req,
      action: "Admin Permissions Updated",
      category: "Admin Action",
      targetType: "admin",
      targetId: user.admin_id || user.user_id,
      details: { email: user.email, role: user.admin_role, permissions: user.permissions },
    });
    return res.status(200).json({
      success: true,
      message: "Admin user permissions updated successfully",
      data: user,
    });
  } catch (error) {
    return next(error);
  }
};

const updateAdminStatus = async (req, res, next) => {
  try {
    const user = await usersService.updateAdminStatus(
      req.params.id,
      req.user.id,
      req.body
    );
    await logAdminAction({
      req,
      action: user.status === "active" ? "Admin Activated" : "Admin Deactivated",
      category: user.status === "inactive" ? "Suspension" : "Admin Action",
      targetType: "admin",
      targetId: user.admin_id || user.user_id,
      details: { email: user.email, updatedStatus: user.status },
    });
    return res.status(200).json({
      success: true,
      message: "Admin user status updated successfully",
      data: user,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  listAdminUsers,
  getAdminUserById,
  createAdminUser,
  updateAdminPermissions,
  updateAdminStatus,
};
