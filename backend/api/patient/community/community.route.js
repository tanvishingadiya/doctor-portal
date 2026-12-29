const express = require("express");
const router = express.Router();

const {
  authenticate,
  authenticateOptional,
} = require("../../../middleware/auth.middleware");
const {
  uploadCommunityPostImage,
  uploadCommunityCommentAttachment,
} = require("../../../middleware/upload.middleware");
const communityController = require("./community.controller");
const {
  postIdParamRule,
  listFeedQueryRules,
  createPostRules,
  updatePostRules,
  commentIdParamRule,
  createCommentRules,
  toggleReactionRules,
  groupIdParamRule,
  groupMembershipRules,
  handleValidationErrors,
} = require("./community.validator");

// Public feed & category routes
router.get("/categories", communityController.getCategories);
router.get(
  "/posts",
  authenticateOptional,
  listFeedQueryRules,
  handleValidationErrors,
  communityController.getFeed
);

// Authenticated user's posts (must come before /posts/:id)
router.get("/posts/mine", authenticate, communityController.getMyPosts);

// Single post detail
router.get(
  "/posts/:id",
  authenticateOptional,
  postIdParamRule,
  handleValidationErrors,
  communityController.getPostById
);

// Create, edit & soft-delete post
router.post(
  "/posts",
  authenticate,
  uploadCommunityPostImage,
  createPostRules,
  handleValidationErrors,
  communityController.createPost
);

router.patch(
  "/posts/:id",
  authenticate,
  uploadCommunityPostImage,
  updatePostRules,
  handleValidationErrors,
  communityController.updatePost
);

router.delete(
  "/posts/:id",
  authenticate,
  postIdParamRule,
  handleValidationErrors,
  communityController.deletePost
);

// Comments
router.get(
  "/posts/:id/comments",
  authenticateOptional,
  postIdParamRule,
  handleValidationErrors,
  communityController.getPostComments
);

router.post(
  "/posts/:id/comments",
  authenticate,
  uploadCommunityCommentAttachment,
  createCommentRules,
  handleValidationErrors,
  communityController.addComment
);

router.delete(
  "/comments/:commentId",
  authenticate,
  commentIdParamRule,
  handleValidationErrors,
  communityController.deleteComment
);

// Reactions
router.post(
  "/reactions/toggle",
  authenticate,
  toggleReactionRules,
  handleValidationErrors,
  communityController.toggleReaction
);

// Groups
router.get("/groups", authenticateOptional, communityController.getGroups);

router.get(
  "/groups/:id",
  authenticateOptional,
  groupIdParamRule,
  handleValidationErrors,
  communityController.getGroupById
);

router.post(
  "/groups/:id/membership",
  authenticate,
  groupMembershipRules,
  handleValidationErrors,
  communityController.toggleGroupMembership
);


module.exports = router;





