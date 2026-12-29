const communityService = require("./community.service");
const { logAdminAction } = require("../../../utils/auditLogger");

const listFeedPosts = async (req, res, next) => {
  try {
    const result = await communityService.listFeedPosts(req.query);
    return res.status(200).json({
      success: true,
      message: "Community feed posts fetched successfully",
      data: result.posts,
      pagination: result.pagination,
    });
  } catch (error) {
    return next(error);
  }
};

const getFeedPostById = async (req, res, next) => {
  try {
    const post = await communityService.getFeedPostById(req.params.id);
    return res.status(200).json({
      success: true,
      message: "Community post fetched successfully",
      data: post,
    });
  } catch (error) {
    return next(error);
  }
};

const updateFeedPostStatus = async (req, res, next) => {
  try {
    const post = await communityService.updateFeedPostStatus(req.params.id, req.body);
    return res.status(200).json({
      success: true,
      message: "Community post status updated successfully",
      data: post,
    });
  } catch (error) {
    return next(error);
  }
};

const listBlogs = async (req, res, next) => {
  try {
    const result = await communityService.listBlogs(req.query);
    return res.status(200).json({
      success: true,
      message: "Community blogs fetched successfully",
      data: result.blogs,
      pagination: result.pagination,
    });
  } catch (error) {
    return next(error);
  }
};

const getBlogById = async (req, res, next) => {
  try {
    const blog = await communityService.getBlogById(req.params.id);
    return res.status(200).json({
      success: true,
      message: "Community blog fetched successfully",
      data: blog,
    });
  } catch (error) {
    return next(error);
  }
};

const updateBlogStatus = async (req, res, next) => {
  try {
    const blog = await communityService.updateBlogStatus(
      req.params.id,
      req.user.id,
      req.body
    );
    return res.status(200).json({
      success: true,
      message: "Community blog status updated successfully",
      data: blog,
    });
  } catch (error) {
    return next(error);
  }
};

const listGroups = async (req, res, next) => {
  try {
    const result = await communityService.listGroups(req.query);
    return res.status(200).json({
      success: true,
      message: "Community groups fetched successfully",
      data: result.groups,
      pagination: result.pagination,
    });
  } catch (error) {
    return next(error);
  }
};

const getGroupById = async (req, res, next) => {
  try {
    const group = await communityService.getGroupById(req.params.id);
    return res.status(200).json({
      success: true,
      message: "Community group fetched successfully",
      data: group,
    });
  } catch (error) {
    return next(error);
  }
};

const updateGroupStatus = async (req, res, next) => {
  try {
    const group = await communityService.updateGroupStatus(req.params.id, req.body);
    return res.status(200).json({
      success: true,
      message: "Community group status updated successfully",
      data: group,
    });
  } catch (error) {
    return next(error);
  }
};

const listReports = async (req, res, next) => {
  try {
    const result = await communityService.listReports(req.query);
    return res.status(200).json({
      success: true,
      message: "Community reports fetched successfully",
      data: result.reports,
      pagination: result.pagination,
    });
  } catch (error) {
    return next(error);
  }
};

const getReportById = async (req, res, next) => {
  try {
    const report = await communityService.getReportById(req.params.id);
    return res.status(200).json({
      success: true,
      message: "Community report fetched successfully",
      data: report,
    });
  } catch (error) {
    return next(error);
  }
};

const actOnReport = async (req, res, next) => {
  try {
    const report = await communityService.actOnReport(
      req.params.id,
      req.user.id,
      req.body
    );
    await logAdminAction({
      req,
      action: `Community Report Action (${req.body.action})`,
      category: ["restrict_user", "ban_user"].includes(req.body.action)
        ? "Suspension"
        : "Admin Action",
      targetType: "community_report",
      targetId: report.id,
      details: { action: req.body.action, targetType: report.target_type, targetId: report.target_id },
    });
    return res.status(200).json({
      success: true,
      message: "Report action applied successfully",
      data: report,
    });
  } catch (error) {
    return next(error);
  }
};

const moderateUser = async (req, res, next) => {
  try {
    const result = await communityService.moderateUser(
      req.params.userId,
      req.user.id,
      req.body
    );
    return res.status(200).json({
      success: true,
      message: "User moderation action applied successfully",
      data: result,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  listFeedPosts,
  getFeedPostById,
  updateFeedPostStatus,
  listBlogs,
  getBlogById,
  updateBlogStatus,
  listGroups,
  getGroupById,
  updateGroupStatus,
  listReports,
  getReportById,
  actOnReport,
  moderateUser,
};
