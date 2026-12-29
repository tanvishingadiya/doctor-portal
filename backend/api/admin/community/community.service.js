const communityModel = require("./community.model");
const { createServiceError, parsePagination } = require("../../../utils/serviceHelpers");

const buildPaginationResult = (itemsKey, rows, total, page, limit) => ({
  [itemsKey]: rows,
  pagination: {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit) || 1,
  },
});

// Feed
const listFeedPosts = async (query) => {
  const { page, limit, offset } = parsePagination(query);
  const { rows, total } = await communityModel.listFeedPosts({
    status: query.status,
    search: query.search,
    limit,
    offset,
  });
  return buildPaginationResult("posts", rows, total, page, limit);
};

const getFeedPostById = async (postId) => {
  const post = await communityModel.findFeedPostById(postId);
  if (!post) throw createServiceError("Community post not found", 404);
  return post;
};

const updateFeedPostStatus = async (postId, { action }) => {
  await getFeedPostById(postId);
  const deletedAt = action === "block" ? new Date() : null;
  return communityModel.setFeedPostDeletedAt(postId, deletedAt);
};

// Blogs
const listBlogs = async (query) => {
  const { page, limit, offset } = parsePagination(query);
  const { rows, total } = await communityModel.listBlogs({
    status: query.status,
    search: query.search,
    limit,
    offset,
  });
  return buildPaginationResult("blogs", rows, total, page, limit);
};

const getBlogById = async (blogId) => {
  const blog = await communityModel.findBlogById(blogId);
  if (!blog) throw createServiceError("Blog not found", 404);
  return blog;
};

const updateBlogStatus = async (blogId, adminUserId, { action, rejection_reason }) => {
  await getBlogById(blogId);

  if (action === "approve") {
    return communityModel.updateBlog(blogId, {
      status: "Active",
      rejection_reason: null,
      approved_by: adminUserId,
      approved_at: new Date(),
      deleted_at: null,
    });
  }

  if (action === "reject") {
    const trimmed = typeof rejection_reason === "string" ? rejection_reason.trim() : "";
    if (!trimmed) {
      throw createServiceError("Rejection reason is required when rejecting a blog", 400);
    }
    return communityModel.updateBlog(blogId, {
      status: "Rejected",
      rejection_reason: trimmed,
    });
  }

  if (action === "block") {
    return communityModel.updateBlog(blogId, { deleted_at: new Date() });
  }

  if (action === "unblock") {
    return communityModel.updateBlog(blogId, { deleted_at: null });
  }

  throw createServiceError("Invalid blog action", 400);
};

// Groups
const listGroups = async (query) => {
  const { page, limit, offset } = parsePagination(query);
  const { rows, total } = await communityModel.listGroups({
    status: query.status,
    search: query.search,
    limit,
    offset,
  });
  return buildPaginationResult("groups", rows, total, page, limit);
};

const getGroupById = async (groupId) => {
  const group = await communityModel.findGroupById(groupId);
  if (!group) throw createServiceError("Community group not found", 404);
  return group;
};

const updateGroupStatus = async (groupId, { action }) => {
  await getGroupById(groupId);
  const deletedAt = action === "block" ? new Date() : null;
  return communityModel.setGroupDeletedAt(groupId, deletedAt);
};

// Reports
const listReports = async (query) => {
  const { page, limit, offset } = parsePagination(query);
  const { rows, total } = await communityModel.listReports({
    status: query.status,
    target_type: query.target_type,
    search: query.search,
    limit,
    offset,
  });
  return buildPaginationResult("reports", rows, total, page, limit);
};

const getReportById = async (reportId) => {
  const report = await communityModel.findReportById(reportId);
  if (!report) throw createServiceError("Report not found", 404);
  return report;
};

const actOnReport = async (reportId, adminUserId, { action, reason }) => {
  const report = await getReportById(reportId);
  const note = typeof reason === "string" && reason.trim() ? reason.trim() : report.reason;

  return communityModel.resolveReportWithAction({
    reportId,
    targetType: report.target_type,
    targetId: report.target_id,
    action,
    reason: note,
    adminUserId,
  });
};

// Direct User Moderation
const moderateUser = async (userId, adminUserId, { action, reason }) => {
  const user = await communityModel.findUserById(userId);
  if (!user) throw createServiceError("User not found", 404);

  const statusMap = {
    warn: null,
    restrict: "restricted",
    ban: "suspended",
    activate: "active",
  };

  const warning = await communityModel.moderateUserAndLog({
    userId,
    actionType: action,
    reason: String(reason || `Admin action: ${action}`).trim(),
    issuedBy: adminUserId,
    userStatus: statusMap[action],
  });

  const updatedUser = await communityModel.findUserById(userId);
  return { user: updatedUser, log: warning };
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
