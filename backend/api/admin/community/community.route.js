const express = require("express");
const router = express.Router();

const communityController = require("./community.controller");
const {
  authenticate,
  authorizeRoles,
} = require("../../../middleware/auth.middleware");
const {
  validateRequest,
  idParamValidator,
  paginationQueryValidator,
  blockUnblockValidator,
  blogStatusValidator,
  reportActionValidator,
  userModerateValidator,
} = require("./community.validator");

router.use(authenticate, authorizeRoles("Admin"));

// Feed Moderation
router.get("/feed", paginationQueryValidator, validateRequest, communityController.listFeedPosts);
router.get("/feed/:id", idParamValidator, validateRequest, communityController.getFeedPostById);
router.patch("/feed/:id/status", blockUnblockValidator, validateRequest, communityController.updateFeedPostStatus);

// Blog Approvals
router.get("/blogs", paginationQueryValidator, validateRequest, communityController.listBlogs);
router.get("/blogs/:id", idParamValidator, validateRequest, communityController.getBlogById);
router.patch("/blogs/:id/status", blogStatusValidator, validateRequest, communityController.updateBlogStatus);

// Group Management
router.get("/groups", paginationQueryValidator, validateRequest, communityController.listGroups);
router.get("/groups/:id", idParamValidator, validateRequest, communityController.getGroupById);
router.patch("/groups/:id/status", blockUnblockValidator, validateRequest, communityController.updateGroupStatus);

// Reported Content Review
router.get("/reports", paginationQueryValidator, validateRequest, communityController.listReports);
router.get("/reports/:id", idParamValidator, validateRequest, communityController.getReportById);
router.patch("/reports/:id/action", reportActionValidator, validateRequest, communityController.actOnReport);

// Direct User Moderation (warn / restrict / ban / activate)
router.patch("/users/:userId/moderate", userModerateValidator, validateRequest, communityController.moderateUser);

module.exports = router;
