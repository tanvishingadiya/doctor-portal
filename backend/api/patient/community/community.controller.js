const fs = require("fs");
const path = require("path");
const communityModel = require("./community.model");
const {
  COMMUNITY_UPLOAD_DIR,
  getCommunityFileUrl,
} = require("../../../middleware/upload.middleware");

const removeLocalUploadIfExists = (filename) => {
  if (!filename) return;
  const safeName = path.basename(filename);
  const fullPath = path.join(COMMUNITY_UPLOAD_DIR, safeName);
  fs.unlink(fullPath, () => {});
};

const getCategories = async (req, res, next) => {
  try {
    const categories = await communityModel.getActiveCategories();
    return res.status(200).json({
      success: true,
      data: categories,
    });
  } catch (err) {
    return next(err);
  }
};

const getFeed = async (req, res, next) => {
  try {
    const { category, search, groupId, page, limit } = req.query;
    const currentUserId = req.user ? req.user.id : null;

    const result = await communityModel.listFeedPosts({
      category,
      search,
      groupId,
      page,
      limit,
      currentUserId,
    });

    return res.status(200).json({
      success: true,
      data: result.posts,
      pagination: result.pagination,
    });
  } catch (err) {
    return next(err);
  }
};

const getMyPosts = async (req, res, next) => {
  try {
    const posts = await communityModel.listMyPosts(req.user.id);
    return res.status(200).json({
      success: true,
      data: posts,
    });
  } catch (err) {
    return next(err);
  }
};

const getPostById = async (req, res, next) => {
  try {
    const postId = Number(req.params.id);
    const currentUserId = req.user ? req.user.id : null;

    const post = await communityModel.findPostById(postId, currentUserId);
    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: post,
    });
  } catch (err) {
    return next(err);
  }
};

const createPost = async (req, res, next) => {
  try {
    const { title, body, category_id, group_id } = req.body;
    const uploadedFile = req.file;

    const payload = {
      author_id: req.user.id,
      title: title ? String(title).trim() : null,
      body: String(body).trim(),
      category_id: category_id ? Number(category_id) : null,
      group_id: group_id ? Number(group_id) : null,
      image_url: uploadedFile ? getCommunityFileUrl(uploadedFile.filename) : null,
      image_key: uploadedFile ? uploadedFile.filename : null,
    };

    const created = await communityModel.createPost(payload);

    return res.status(201).json({
      success: true,
      message: "Post created successfully",
      data: created,
    });
  } catch (err) {
    if (req.file && req.file.filename) {
      removeLocalUploadIfExists(req.file.filename);
    }
    return next(err);
  }
};

const updatePost = async (req, res, next) => {
  try {
    const postId = Number(req.params.id);
    const existing = await communityModel.findRawPostById(postId);

    if (!existing || existing.deleted_at) {
      if (req.file && req.file.filename) {
        removeLocalUploadIfExists(req.file.filename);
      }
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    if (Number(existing.author_id) !== Number(req.user.id)) {
      if (req.file && req.file.filename) {
        removeLocalUploadIfExists(req.file.filename);
      }
      return res.status(403).json({
        success: false,
        message: "You are not allowed to edit this post",
      });
    }

    const { title, body, category_id, group_id, remove_image } = req.body;
    const updates = {};
    let oldImageKeyToRemove = null;

    if (title !== undefined) {
      updates.title = title ? String(title).trim() : null;
    }
    if (body !== undefined) {
      updates.body = String(body).trim();
    }
    if (category_id !== undefined) {
      updates.category_id = category_id ? Number(category_id) : null;
    }
    if (group_id !== undefined) {
      updates.group_id = group_id ? Number(group_id) : null;
    }

    const shouldRemoveImage =
      remove_image === true || String(remove_image).toLowerCase() === "true";

    if (req.file) {
      updates.image_url = getCommunityFileUrl(req.file.filename);
      updates.image_key = req.file.filename;
      oldImageKeyToRemove = existing.image_key;
    } else if (shouldRemoveImage) {
      updates.image_url = null;
      updates.image_key = null;
      oldImageKeyToRemove = existing.image_key;
    }

    const updated = await communityModel.updatePostById(
      postId,
      updates,
      req.user.id
    );

    if (oldImageKeyToRemove) {
      removeLocalUploadIfExists(oldImageKeyToRemove);
    }

    return res.status(200).json({
      success: true,
      message: "Post updated successfully",
      data: updated,
    });
  } catch (err) {
    if (req.file && req.file.filename) {
      removeLocalUploadIfExists(req.file.filename);
    }
    return next(err);
  }
};

const deletePost = async (req, res, next) => {
  try {
    const postId = Number(req.params.id);
    const existing = await communityModel.findRawPostById(postId);

    if (!existing || existing.deleted_at) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    if (Number(existing.author_id) !== Number(req.user.id)) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to delete this post",
      });
    }

    const deleted = await communityModel.softDeletePostById(postId);

    return res.status(200).json({
      success: true,
      message: "Post deleted successfully",
      data: deleted,
    });
  } catch (err) {
    return next(err);
  }
};

const detectAttachmentType = (mimetype = "") => {
  if (mimetype.startsWith("image/")) return "img";
  if (mimetype.startsWith("audio/")) return "aud";
  return "doc";
};

// --- Comments ---
const getPostComments = async (req, res, next) => {
  try {
    const postId = Number(req.params.id);
    const post = await communityModel.findRawPostById(postId);
    if (!post || post.deleted_at) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    const currentUserId = req.user ? req.user.id : null;
    const comments = await communityModel.listCommentsByPostId(
      postId,
      currentUserId
    );

    return res.status(200).json({
      success: true,
      data: comments,
    });
  } catch (err) {
    return next(err);
  }
};

const addComment = async (req, res, next) => {
  try {
    const postId = Number(req.params.id);
    const post = await communityModel.findRawPostById(postId);

    if (!post || post.deleted_at) {
      if (req.file && req.file.filename) {
        removeLocalUploadIfExists(req.file.filename);
      }
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    const { body, parent_comment_id } = req.body;
    const payload = {
      post_id: postId,
      author_id: req.user.id,
      parent_comment_id: parent_comment_id ? Number(parent_comment_id) : null,
      body: String(body).trim(),
      attachment_url: req.file ? getCommunityFileUrl(req.file.filename) : null,
      attachment_type: req.file ? detectAttachmentType(req.file.mimetype) : null,
    };

    const comment = await communityModel.createComment(payload);

    return res.status(201).json({
      success: true,
      message: "Comment added successfully",
      data: comment,
    });
  } catch (err) {
    if (req.file && req.file.filename) {
      removeLocalUploadIfExists(req.file.filename);
    }
    return next(err);
  }
};

const deleteComment = async (req, res, next) => {
  try {
    const commentId = Number(req.params.commentId);
    const existing = await communityModel.findRawCommentById(commentId);

    if (!existing || existing.deleted_at) {
      return res.status(404).json({
        success: false,
        message: "Comment not found",
      });
    }

    if (Number(existing.author_id) !== Number(req.user.id)) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to delete this comment",
      });
    }

    const deleted = await communityModel.softDeleteCommentById(commentId);

    return res.status(200).json({
      success: true,
      message: "Comment deleted successfully",
      data: deleted,
    });
  } catch (err) {
    return next(err);
  }
};

// --- Reactions ---
const toggleReaction = async (req, res, next) => {
  try {
    const { target_type, target_id, reaction_type } = req.body;
    const targetId = Number(target_id);

    if (target_type === "post") {
      const post = await communityModel.findRawPostById(targetId);
      if (!post || post.deleted_at) {
        return res.status(404).json({
          success: false,
          message: "Post not found",
        });
      }
    } else if (target_type === "comment") {
      const comment = await communityModel.findRawCommentById(targetId);
      if (!comment || comment.deleted_at) {
        return res.status(404).json({
          success: false,
          message: "Comment not found",
        });
      }
    }

    const result = await communityModel.toggleReaction({
      userId: req.user.id,
      targetType: target_type,
      targetId,
      reactionType: reaction_type,
    });

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    return next(err);
  }
};

// --- Groups ---
const getGroups = async (req, res, next) => {
  try {
    const { search } = req.query;
    const currentUserId = req.user ? req.user.id : null;
    const groups = await communityModel.listGroups({ search, currentUserId });

    return res.status(200).json({
      success: true,
      data: groups,
    });
  } catch (err) {
    return next(err);
  }
};

const getGroupById = async (req, res, next) => {
  try {
    const groupId = Number(req.params.id);
    const currentUserId = req.user ? req.user.id : null;
    const group = await communityModel.findGroupById(groupId, currentUserId);

    if (!group) {
      return res.status(404).json({
        success: false,
        message: "Group not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: group,
    });
  } catch (err) {
    return next(err);
  }
};

const toggleGroupMembership = async (req, res, next) => {
  try {
    const groupId = Number(req.params.id);
    const { action } = req.body;

    const result = await communityModel.toggleGroupMembership({
      groupId,
      userId: req.user.id,
      action,
    });

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  getCategories,
  getFeed,
  getMyPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
  getPostComments,
  addComment,
  deleteComment,
  toggleReaction,
  getGroups,
  getGroupById,
  toggleGroupMembership,
};