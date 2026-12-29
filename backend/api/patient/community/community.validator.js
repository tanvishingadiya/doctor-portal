const { body, param, query } = require("express-validator");
const { handleValidationErrors } = require("../../../middleware/validate.middleware");

const postIdParamRule = [
  param("id")
    .isInt({ min: 1 })
    .withMessage("Post ID must be a positive integer"),
];

const listFeedQueryRules = [
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("page must be a positive integer"),
  query("limit")
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage("limit must be between 1 and 50"),
  query("groupId")
    .optional()
    .isInt({ min: 1 })
    .withMessage("groupId must be a positive integer"),
];

const createPostRules = [
  body("title")
    .optional({ nullable: true, checkFalsy: true })
    .trim()
    .isLength({ max: 255 })
    .withMessage("Title cannot exceed 255 characters"),
  body("body")
    .trim()
    .notEmpty()
    .withMessage("Post body is required"),
  body("category_id")
    .optional({ nullable: true, checkFalsy: true })
    .isInt({ min: 1 })
    .withMessage("category_id must be a valid integer"),
  body("group_id")
    .optional({ nullable: true, checkFalsy: true })
    .isInt({ min: 1 })
    .withMessage("group_id must be a valid integer"),
];

const updatePostRules = [
  ...postIdParamRule,
  body("title")
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 255 })
    .withMessage("Title cannot exceed 255 characters"),
  body("body")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Post body cannot be empty"),
  body("category_id")
    .optional({ nullable: true, checkFalsy: true })
    .isInt({ min: 1 })
    .withMessage("category_id must be a valid integer"),
  body("group_id")
    .optional({ nullable: true, checkFalsy: true })
    .isInt({ min: 1 })
    .withMessage("group_id must be a valid integer"),
  body("remove_image")
    .optional()
    .isBoolean()
    .withMessage("remove_image must be a boolean"),
];

const commentIdParamRule = [
  param("commentId")
    .isInt({ min: 1 })
    .withMessage("Comment ID must be a positive integer"),
];

const createCommentRules = [
  ...postIdParamRule,
  body("body")
    .trim()
    .notEmpty()
    .withMessage("Comment body is required"),
  body("parent_comment_id")
    .optional({ nullable: true, checkFalsy: true })
    .isInt({ min: 1 })
    .withMessage("parent_comment_id must be a positive integer"),
];

const toggleReactionRules = [
  body("target_type")
    .isIn(["post", "comment"])
    .withMessage("target_type must be 'post' or 'comment'"),
  body("target_id")
    .isInt({ min: 1 })
    .withMessage("target_id must be a positive integer"),
  body("reaction_type")
    .isIn(["like", "upvote", "save"])
    .withMessage("reaction_type must be 'like', 'upvote', or 'save'"),
];

const groupIdParamRule = [
  param("id")
    .isInt({ min: 1 })
    .withMessage("Group ID must be a positive integer"),
];

const groupMembershipRules = [
  ...groupIdParamRule,
  body("action")
    .isIn(["join", "follow"])
    .withMessage("action must be 'join' or 'follow'"),
];

module.exports = {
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
};


