const db = require("../../../knex_db/db");

const getActiveCategories = () =>
  db("community_categories")
    .select("id", "name", "slug", "sort_order")
    .where({ is_active: true })
    .orderBy("sort_order", "asc")
    .orderBy("id", "asc");

const attachEngagementMetadata = async (posts, currentUserId) => {
  if (!posts.length) return [];

  const postIds = posts.map((p) => p.id);

  const reactionRows = await db("community_reactions")
    .select("target_id", "reaction_type", "user_id")
    .where({ target_type: "post" })
    .whereIn("target_id", postIds);

  const commentCountRows = await db("community_comments")
    .select("post_id")
    .count("* as count")
    .whereIn("post_id", postIds)
    .whereNull("deleted_at")
    .groupBy("post_id");

  const commentCountMap = new Map(
    commentCountRows.map((row) => [Number(row.post_id), Number(row.count)])
  );

  const statsMap = new Map();
  for (const postId of postIds) {
    statsMap.set(postId, {
      likes: 0,
      upvotes: 0,
      saves: 0,
      userLiked: false,
      userUpvoted: false,
      userSaved: false,
    });
  }

  for (const r of reactionRows) {
    const stat = statsMap.get(Number(r.target_id));
    if (!stat) continue;

    if (r.reaction_type === "like") {
      stat.likes += 1;
      if (currentUserId && Number(r.user_id) === Number(currentUserId)) {
        stat.userLiked = true;
      }
    } else if (r.reaction_type === "upvote") {
      stat.upvotes += 1;
      if (currentUserId && Number(r.user_id) === Number(currentUserId)) {
        stat.userUpvoted = true;
      }
    } else if (r.reaction_type === "save") {
      stat.saves += 1;
      if (currentUserId && Number(r.user_id) === Number(currentUserId)) {
        stat.userSaved = true;
      }
    }
  }

  return posts.map((post) => {
    const stat = statsMap.get(Number(post.id)) || {
      likes: 0,
      upvotes: 0,
      saves: 0,
      userLiked: false,
      userUpvoted: false,
      userSaved: false,
    };

    return {
      ...post,
      commentsCount: commentCountMap.get(Number(post.id)) || 0,
      likesCount: stat.likes,
      upvotesCount: stat.upvotes,
      savesCount: stat.saves,
      userReactions: {
        liked: stat.userLiked,
        upvoted: stat.userUpvoted,
        saved: stat.userSaved,
      },
    };
  });
};

const basePostQuery = () =>
  db("community_posts as p")
    .leftJoin("users as u", "p.author_id", "u.id")
    .leftJoin("community_categories as c", "p.category_id", "c.id")
    .leftJoin("community_groups as g", "p.group_id", "g.id")
    .whereNull("p.deleted_at")
    .select(
      "p.id",
      "p.author_id",
      db.raw("TRIM(CONCAT_WS(' ', u.first_name, u.last_name)) as author_name"),
      "p.category_id",
      "c.name as category_name",
      "c.slug as category_slug",
      "p.group_id",
      "g.title as group_title",
      "p.title",
      "p.body",
      "p.image_url",
      "p.image_key",
      "p.created_at",
      "p.updated_at"
    );

const listFeedPosts = async ({
  category,
  search,
  groupId,
  page = 1,
  limit = 20,
  currentUserId = null,
}) => {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(50, Math.max(1, Number(limit) || 20));
  const offset = (safePage - 1) * safeLimit;

  const applyFilters = (queryBuilder) => {
    if (category && category.toLowerCase() !== "all") {
      if (/^\d+$/.test(String(category))) {
        queryBuilder.where("p.category_id", Number(category));
      } else {
        queryBuilder.where(function () {
          this.whereILike("c.slug", category).orWhereILike("c.name", category);
        });
      }
    }

    if (groupId && /^\d+$/.test(String(groupId))) {
      queryBuilder.where("p.group_id", Number(groupId));
    }

    if (search && String(search).trim()) {
      const term = `%${String(search).trim()}%`;
      queryBuilder.where(function () {
        this.whereILike("p.title", term).orWhereILike("p.body", term);
      });
    }
  };

  const countQuery = db("community_posts as p")
    .leftJoin("community_categories as c", "p.category_id", "c.id")
    .whereNull("p.deleted_at");
  applyFilters(countQuery);

  const [{ total }] = await countQuery.count("* as total");

  const dataQuery = basePostQuery();
  applyFilters(dataQuery);

  const rows = await dataQuery
    .orderBy("p.created_at", "desc")
    .orderBy("p.id", "desc")
    .limit(safeLimit)
    .offset(offset);

  const posts = await attachEngagementMetadata(rows, currentUserId);

  return {
    posts,
    pagination: {
      page: safePage,
      limit: safeLimit,
      total: Number(total),
      totalPages: Math.max(1, Math.ceil(Number(total) / safeLimit)),
    },
  };
};

const listMyPosts = async (userId) => {
  const rows = await basePostQuery()
    .where("p.author_id", userId)
    .orderBy("p.created_at", "desc")
    .orderBy("p.id", "desc");

  return attachEngagementMetadata(rows, userId);
};

const findPostById = async (postId, currentUserId = null) => {
  const row = await basePostQuery().where("p.id", postId).first();
  if (!row) return null;

  const [enriched] = await attachEngagementMetadata([row], currentUserId);
  return enriched;
};

const findRawPostById = (postId) =>
  db("community_posts").where({ id: postId }).first();

const createPost = async (payload) => {
  const [inserted] = await db("community_posts")
    .insert(payload)
    .returning("id");

  return findPostById(inserted.id, payload.author_id);
};

const updatePostById = async (postId, payload, currentUserId) => {
  await db("community_posts")
    .where({ id: postId })
    .whereNull("deleted_at")
    .update({
      ...payload,
      updated_at: db.fn.now(),
    });

  return findPostById(postId, currentUserId);
};

const softDeletePostById = async (postId) => {
  const [deleted] = await db("community_posts")
    .where({ id: postId })
    .whereNull("deleted_at")
    .update({
      deleted_at: db.fn.now(),
      updated_at: db.fn.now(),
    })
    .returning(["id", "deleted_at"]);

  return deleted || null;
};

// --- Comments ---
const attachCommentReactions = async (comments, currentUserId) => {
  if (!comments.length) return [];

  const commentIds = comments.map((c) => c.id);
  const reactionRows = await db("community_reactions")
    .select("target_id", "reaction_type", "user_id")
    .where({ target_type: "comment" })
    .whereIn("target_id", commentIds);

  const statsMap = new Map();
  for (const id of commentIds) {
    statsMap.set(id, {
      likes: 0,
      upvotes: 0,
      userLiked: false,
      userUpvoted: false,
    });
  }

  for (const r of reactionRows) {
    const stat = statsMap.get(Number(r.target_id));
    if (!stat) continue;

    if (r.reaction_type === "like") {
      stat.likes += 1;
      if (currentUserId && Number(r.user_id) === Number(currentUserId)) {
        stat.userLiked = true;
      }
    } else if (r.reaction_type === "upvote") {
      stat.upvotes += 1;
      if (currentUserId && Number(r.user_id) === Number(currentUserId)) {
        stat.userUpvoted = true;
      }
    }
  }

  return comments.map((comment) => {
    const stat = statsMap.get(Number(comment.id)) || {
      likes: 0,
      upvotes: 0,
      userLiked: false,
      userUpvoted: false,
    };
    return {
      ...comment,
      likesCount: stat.likes,
      upvotesCount: stat.upvotes,
      userReactions: {
        liked: stat.userLiked,
        upvoted: stat.userUpvoted,
      },
    };
  });
};

const listCommentsByPostId = async (postId, currentUserId = null) => {
  const rows = await db("community_comments as cm")
    .leftJoin("users as u", "cm.author_id", "u.id")
    .where("cm.post_id", postId)
    .whereNull("cm.deleted_at")
    .select(
      "cm.id",
      "cm.post_id",
      "cm.author_id",
      db.raw("TRIM(CONCAT_WS(' ', u.first_name, u.last_name)) as author_name"),
      "cm.parent_comment_id",
      "cm.body",
      "cm.attachment_url",
      "cm.attachment_type",
      "cm.created_at",
      "cm.updated_at"
    )
    .orderBy("cm.created_at", "asc")
    .orderBy("cm.id", "asc");

  return attachCommentReactions(rows, currentUserId);
};

const createComment = async (payload) => {
  const [inserted] = await db("community_comments")
    .insert(payload)
    .returning("id");

  const row = await db("community_comments as cm")
    .leftJoin("users as u", "cm.author_id", "u.id")
    .where("cm.id", inserted.id)
    .select(
      "cm.id",
      "cm.post_id",
      "cm.author_id",
      db.raw("TRIM(CONCAT_WS(' ', u.first_name, u.last_name)) as author_name"),
      "cm.parent_comment_id",
      "cm.body",
      "cm.attachment_url",
      "cm.attachment_type",
      "cm.created_at",
      "cm.updated_at"
    )
    .first();

  const [enriched] = await attachCommentReactions([row], payload.author_id);
  return enriched;
};

const findRawCommentById = (commentId) =>
  db("community_comments").where({ id: commentId }).first();

const softDeleteCommentById = async (commentId) => {
  const [deleted] = await db("community_comments")
    .where({ id: commentId })
    .whereNull("deleted_at")
    .update({
      deleted_at: db.fn.now(),
      updated_at: db.fn.now(),
    })
    .returning(["id", "deleted_at"]);

  return deleted || null;
};

// --- Reactions ---
const toggleReaction = async ({ userId, targetType, targetId, reactionType }) => {
  const existing = await db("community_reactions")
    .where({
      user_id: userId,
      target_type: targetType,
      target_id: targetId,
      reaction_type: reactionType,
    })
    .first();

  let active;
  if (existing) {
    await db("community_reactions").where({ id: existing.id }).del();
    active = false;
  } else {
    await db("community_reactions").insert({
      user_id: userId,
      target_type: targetType,
      target_id: targetId,
      reaction_type: reactionType,
    });
    active = true;
  }

  const [{ count }] = await db("community_reactions")
    .where({
      target_type: targetType,
      target_id: targetId,
      reaction_type: reactionType,
    })
    .count("* as count");

  return {
    targetType,
    targetId,
    reactionType,
    active,
    count: Number(count),
  };
};

// --- Groups ---
const attachGroupMeta = async (groups, currentUserId) => {
  if (!groups.length) return [];

  const groupIds = groups.map((g) => g.id);

  const memberCounts = await db("community_group_members")
    .select("group_id")
    .count("* as count")
    .whereIn("group_id", groupIds)
    .andWhere("is_joined", true)
    .groupBy("group_id");

  const countMap = new Map(
    memberCounts.map((row) => [Number(row.group_id), Number(row.count)])
  );

  let userMembershipMap = new Map();
  if (currentUserId) {
    const userRows = await db("community_group_members")
      .whereIn("group_id", groupIds)
      .andWhere("user_id", currentUserId)
      .select("group_id", "is_joined", "is_following");

    userMembershipMap = new Map(
      userRows.map((row) => [
        Number(row.group_id),
        {
          isJoined: Boolean(row.is_joined),
          isFollowing: Boolean(row.is_following),
        },
      ])
    );
  }

  return groups.map((group) => {
    const membership = userMembershipMap.get(Number(group.id)) || {
      isJoined: false,
      isFollowing: false,
    };

    return {
      ...group,
      membersCount: countMap.get(Number(group.id)) || 0,
      isJoined: membership.isJoined,
      isFollowing: membership.isFollowing,
    };
  });
};

const listGroups = async ({ search, currentUserId = null }) => {
  const query = db("community_groups")
    .whereNull("deleted_at")
    .select(
      "id",
      "title",
      "subtitle",
      "about",
      "bullets",
      "image_url",
      "created_at",
      "updated_at"
    );

  if (search && String(search).trim()) {
    const term = `%${String(search).trim()}%`;
    query.where(function () {
      this.whereILike("title", term)
        .orWhereILike("subtitle", term)
        .orWhereILike("about", term);
    });
  }

  const rows = await query.orderBy("id", "asc");
  return attachGroupMeta(rows, currentUserId);
};

const findGroupById = async (groupId, currentUserId = null) => {
  const row = await db("community_groups")
    .where({ id: groupId })
    .whereNull("deleted_at")
    .select(
      "id",
      "title",
      "subtitle",
      "about",
      "bullets",
      "image_url",
      "created_at",
      "updated_at"
    )
    .first();

  if (!row) return null;

  const [enrichedGroup] = await attachGroupMeta([row], currentUserId);
  const discussionsResult = await listFeedPosts({
    groupId,
    page: 1,
    limit: 20,
    currentUserId,
  });

  return {
    ...enrichedGroup,
    discussions: discussionsResult.posts,
  };
};

const toggleGroupMembership = async ({ groupId, userId, action }) => {
  const field = action === "join" ? "is_joined" : "is_following";

  const existing = await db("community_group_members")
    .where({ group_id: groupId, user_id: userId })
    .first();

  if (existing) {
    const nextValue = !existing[field];
    const [updated] = await db("community_group_members")
      .where({ id: existing.id })
      .update({ [field]: nextValue })
      .returning(["group_id", "is_joined", "is_following"]);

    return updated;
  }

  const [inserted] = await db("community_group_members")
    .insert({
      group_id: groupId,
      user_id: userId,
      is_joined: action === "join",
      is_following: action === "follow",
    })
    .returning(["group_id", "is_joined", "is_following"]);

  return inserted;
};

module.exports = {
  getActiveCategories,
  listFeedPosts,
  listMyPosts,
  findPostById,
  findRawPostById,
  createPost,
  updatePostById,
  softDeletePostById,
  listCommentsByPostId,
  createComment,
  findRawCommentById,
  softDeleteCommentById,
  toggleReaction,
  listGroups,
  findGroupById,
  toggleGroupMembership,
};