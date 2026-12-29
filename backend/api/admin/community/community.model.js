const db = require("../../../knex_db/db");

// --------------------------------------------------------- Feed Moderation (community_posts) --------------------------------------------------------- //

const feedBaseQuery = (knexInstance = db) =>
  knexInstance("community_posts as p")
    .innerJoin("users as u", "p.author_id", "u.id")
    .leftJoin("community_categories as c", "p.category_id", "c.id")
    .leftJoin("community_groups as g", "p.group_id", "g.id");

const FEED_SELECT = [
  "p.id",
  "p.author_id",
  "p.category_id",
  "p.group_id",
  "p.title",
  "p.body",
  "p.image_url",
  "p.deleted_at",
  "p.created_at",
  "p.updated_at",
  "u.first_name as author_first_name",
  "u.last_name as author_last_name",
  "u.email as author_email",
  "u.status as author_status",
  "c.name as category_name",
  "g.title as group_name",
  db.raw(
    "('POST-' || (10000 + p.id)::text) AS post_code"
  ),
  db.raw(
    "(SELECT COUNT(*)::int FROM community_reports r WHERE r.target_type = 'post' AND r.target_id = p.id AND r.status = 'Pending') AS pending_reports"
  ),
  db.raw(
    "(SELECT COUNT(*)::int FROM community_comments cm WHERE cm.post_id = p.id AND cm.deleted_at IS NULL) AS comments_count"
  ),
  db.raw(`
    CASE
      WHEN p.deleted_at IS NOT NULL THEN 'Blocked'
      WHEN EXISTS (
        SELECT 1 FROM community_reports r
        WHERE r.target_type = 'post' AND r.target_id = p.id AND r.status = 'Pending'
      ) THEN 'Reported'
      ELSE 'Active'
    END AS status
  `),
];

const applyFeedFilters = (query, { status, search }) => {
  if (status) {
    const norm = String(status).trim().toLowerCase();
    if (norm === "blocked") {
      query.whereNotNull("p.deleted_at");
    } else if (norm === "reported") {
      query.whereNull("p.deleted_at").whereExists(function () {
        this.select(1)
          .from("community_reports as r")
          .whereRaw("r.target_type = 'post' AND r.target_id = p.id AND r.status = 'Pending'");
      });
    } else if (norm === "active") {
      query.whereNull("p.deleted_at").whereNotExists(function () {
        this.select(1)
          .from("community_reports as r")
          .whereRaw("r.target_type = 'post' AND r.target_id = p.id AND r.status = 'Pending'");
      });
    }
  }

  if (search && String(search).trim()) {
    const pattern = `%${String(search).trim()}%`;
    query.andWhere((qb) => {
      qb.whereILike("p.title", pattern)
        .orWhereILike("p.body", pattern)
        .orWhereILike("u.first_name", pattern)
        .orWhereILike("u.last_name", pattern)
        .orWhereRaw("CONCAT(u.first_name, ' ', u.last_name) ILIKE ?", [pattern]);
    });
  }

  return query;
};

const listFeedPosts = async ({ status, search, limit, offset }) => {
  const dataQuery = applyFeedFilters(feedBaseQuery().select(FEED_SELECT), { status, search })
    .orderBy("p.created_at", "desc")
    .limit(limit)
    .offset(offset);

  const countQuery = applyFeedFilters(
    feedBaseQuery().count("p.id as total"),
    { status, search }
  ).first();

  const [rows, countResult] = await Promise.all([dataQuery, countQuery]);
  return { rows, total: Number(countResult?.total || 0) };
};

const findFeedPostById = async (postId, knexInstance = db) =>
  feedBaseQuery(knexInstance).select(FEED_SELECT).where("p.id", postId).first();

const setFeedPostDeletedAt = async (postId, deletedAt, knexInstance = db) => {
  await knexInstance("community_posts")
    .where({ id: postId })
    .update({ deleted_at: deletedAt, updated_at: knexInstance.fn.now() });
  return findFeedPostById(postId, knexInstance);
};

// --------------------------------------------------------- Blog Approvals (community_blogs) --------------------------------------------------------- //

const blogBaseQuery = (knexInstance = db) =>
  knexInstance("community_blogs as b")
    .innerJoin("users as u", "b.author_id", "u.id")
    .leftJoin("community_categories as c", "b.category_id", "c.id");

const BLOG_SELECT = [
  "b.id",
  "b.author_id",
  "b.category_id",
  "b.title",
  "b.body",
  "b.image_url",
  "b.status",
  "b.rejection_reason",
  "b.approved_by",
  "b.approved_at",
  "b.deleted_at",
  "b.created_at",
  "b.updated_at",
  "u.first_name as author_first_name",
  "u.last_name as author_last_name",
  "u.email as author_email",
  "c.name as category_name",
  db.raw("('BLOG-' || (20000 + b.id)::text) AS blog_code"),
];

const applyBlogFilters = (query, { status, search }) => {
  if (status) {
    const norm = String(status).trim().toLowerCase();
    if (norm === "blocked") {
      query.whereNotNull("b.deleted_at");
    } else {
      query.whereNull("b.deleted_at").whereRaw("LOWER(b.status) = ?", [norm]);
    }
  } else {
    query.whereNull("b.deleted_at");
  }

  if (search && String(search).trim()) {
    const pattern = `%${String(search).trim()}%`;
    query.andWhere((qb) => {
      qb.whereILike("b.title", pattern)
        .orWhereILike("u.first_name", pattern)
        .orWhereILike("u.last_name", pattern)
        .orWhereRaw("CONCAT(u.first_name, ' ', u.last_name) ILIKE ?", [pattern]);
    });
  }

  return query;
};

const listBlogs = async ({ status, search, limit, offset }) => {
  const dataQuery = applyBlogFilters(blogBaseQuery().select(BLOG_SELECT), { status, search })
    .orderBy("b.created_at", "desc")
    .limit(limit)
    .offset(offset);

  const countQuery = applyBlogFilters(
    blogBaseQuery().count("b.id as total"),
    { status, search }
  ).first();

  const [rows, countResult] = await Promise.all([dataQuery, countQuery]);
  return { rows, total: Number(countResult?.total || 0) };
};

const findBlogById = async (blogId, knexInstance = db) =>
  blogBaseQuery(knexInstance).select(BLOG_SELECT).where("b.id", blogId).first();

const updateBlog = async (blogId, updates, knexInstance = db) => {
  await knexInstance("community_blogs")
    .where({ id: blogId })
    .update({ ...updates, updated_at: knexInstance.fn.now() });
  return findBlogById(blogId, knexInstance);
};

// --------------------------------------------------------- Group Management (community_groups) --------------------------------------------------------- //

const GROUP_SELECT = [
  "g.id",
  "g.title",
  "g.subtitle",
  "g.about",
  "g.bullets",
  "g.image_url",
  "g.deleted_at",
  "g.created_at",
  "g.updated_at",
  db.raw("('GRP-' || (30000 + g.id)::text) AS group_code"),
  db.raw(
    "(SELECT COUNT(*)::int FROM community_group_members gm WHERE gm.group_id = g.id) AS members_count"
  ),
  db.raw(`
    CASE
      WHEN g.deleted_at IS NOT NULL THEN 'Blocked'
      WHEN EXISTS (
        SELECT 1 FROM community_reports r
        WHERE r.target_type = 'group' AND r.target_id = g.id AND r.status = 'Pending'
      ) THEN 'Reported'
      ELSE 'Active'
    END AS status
  `),
];

const applyGroupFilters = (query, { status, search }) => {
  if (status) {
    const norm = String(status).trim().toLowerCase();
    if (norm === "blocked") {
      query.whereNotNull("g.deleted_at");
    } else if (norm === "reported") {
      query.whereNull("g.deleted_at").whereExists(function () {
        this.select(1)
          .from("community_reports as r")
          .whereRaw("r.target_type = 'group' AND r.target_id = g.id AND r.status = 'Pending'");
      });
    } else if (norm === "active") {
      query.whereNull("g.deleted_at").whereNotExists(function () {
        this.select(1)
          .from("community_reports as r")
          .whereRaw("r.target_type = 'group' AND r.target_id = g.id AND r.status = 'Pending'");
      });
    }
  }

  if (search && String(search).trim()) {
    const pattern = `%${String(search).trim()}%`;
    query.andWhere((qb) => {
      qb.whereILike("g.title", pattern).orWhereILike("g.subtitle", pattern);
    });
  }

  return query;
};

const listGroups = async ({ status, search, limit, offset }) => {
  const dataQuery = applyGroupFilters(db("community_groups as g").select(GROUP_SELECT), {
    status,
    search,
  })
    .orderBy("g.created_at", "desc")
    .limit(limit)
    .offset(offset);

  const countQuery = applyGroupFilters(
    db("community_groups as g").count("g.id as total"),
    { status, search }
  ).first();

  const [rows, countResult] = await Promise.all([dataQuery, countQuery]);
  return { rows, total: Number(countResult?.total || 0) };
};

const findGroupById = async (groupId, knexInstance = db) =>
  knexInstance("community_groups as g").select(GROUP_SELECT).where("g.id", groupId).first();

const setGroupDeletedAt = async (groupId, deletedAt, knexInstance = db) => {
  await knexInstance("community_groups")
    .where({ id: groupId })
    .update({ deleted_at: deletedAt, updated_at: knexInstance.fn.now() });
  return findGroupById(groupId, knexInstance);
};

// --------------------------------------------------------- Reported Content Review (community_reports) --------------------------------------------------------- //

const reportBaseQuery = (knexInstance = db) =>
  knexInstance("community_reports as r")
    .innerJoin("users as ru", "r.reported_by", "ru.id")
    .leftJoin("users as rev", "r.reviewed_by", "rev.id");

const REPORT_SELECT = [
  "r.id",
  "r.target_type",
  "r.target_id",
  "r.reported_by",
  "r.reason",
  "r.status",
  "r.action_taken",
  "r.reviewed_by",
  "r.reviewed_at",
  "r.created_at",
  "r.updated_at",
  "ru.first_name as reported_by_first_name",
  "ru.last_name as reported_by_last_name",
  "ru.email as reported_by_email",
  "rev.first_name as reviewed_by_first_name",
  "rev.last_name as reviewed_by_last_name",
  db.raw("('RPT-' || (40000 + r.id)::text) AS report_code"),
];

const applyReportFilters = (query, { status, target_type, search }) => {
  if (status) {
    query.whereRaw("LOWER(r.status) = LOWER(?)", [String(status).trim()]);
  }
  if (target_type) {
    query.whereRaw("LOWER(r.target_type) = LOWER(?)", [String(target_type).trim()]);
  }
  if (search && String(search).trim()) {
    const pattern = `%${String(search).trim()}%`;
    query.andWhere((qb) => {
      qb.whereILike("r.reason", pattern)
        .orWhereILike("ru.first_name", pattern)
        .orWhereILike("ru.last_name", pattern)
        .orWhereRaw("CONCAT(ru.first_name, ' ', ru.last_name) ILIKE ?", [pattern]);
    });
  }
  return query;
};

const listReports = async ({ status, target_type, search, limit, offset }) => {
  const dataQuery = applyReportFilters(reportBaseQuery().select(REPORT_SELECT), {
    status,
    target_type,
    search,
  })
    .orderBy("r.created_at", "desc")
    .limit(limit)
    .offset(offset);

  const countQuery = applyReportFilters(
    reportBaseQuery().count("r.id as total"),
    { status, target_type, search }
  ).first();

  const [rows, countResult] = await Promise.all([dataQuery, countQuery]);
  return { rows, total: Number(countResult?.total || 0) };
};

const findReportById = async (reportId, knexInstance = db) =>
  reportBaseQuery(knexInstance).select(REPORT_SELECT).where("r.id", reportId).first();

const findTargetOwnerUserId = async (targetType, targetId, knexInstance = db) => {
  if (targetType === "post") {
    const row = await knexInstance("community_posts").where({ id: targetId }).select("author_id").first();
    return row?.author_id || null;
  }
  if (targetType === "comment") {
    const row = await knexInstance("community_comments").where({ id: targetId }).select("author_id").first();
    return row?.author_id || null;
  }
  if (targetType === "blog") {
    const row = await knexInstance("community_blogs").where({ id: targetId }).select("author_id").first();
    return row?.author_id || null;
  }
  return null;
};

const blockTargetContent = async (targetType, targetId, knexInstance = db) => {
  const now = knexInstance.fn.now();
  if (targetType === "post") {
    await knexInstance("community_posts").where({ id: targetId }).update({ deleted_at: now, updated_at: now });
  } else if (targetType === "comment") {
    await knexInstance("community_comments").where({ id: targetId }).update({ deleted_at: now, updated_at: now });
  } else if (targetType === "group") {
    await knexInstance("community_groups").where({ id: targetId }).update({ deleted_at: now, updated_at: now });
  } else if (targetType === "blog") {
    await knexInstance("community_blogs").where({ id: targetId }).update({ deleted_at: now, updated_at: now });
  }
};

const findUserById = async (userId, knexInstance = db) =>
  knexInstance("users")
    .select("id", "first_name", "last_name", "email", "status")
    .where({ id: userId, is_deleted: false })
    .first();

const moderateUserAndLog = async ({ userId, reportId, actionType, reason, issuedBy, userStatus }) => {
  return db.transaction(async (trx) => {
    if (userStatus) {
      await trx("users")
        .where({ id: userId, is_deleted: false })
        .update({ status: userStatus, updated_at: trx.fn.now() });
    }

    const [warning] = await trx("community_warnings")
      .insert({
        user_id: userId,
        report_id: reportId || null,
        action_type: actionType,
        reason,
        issued_by: issuedBy,
      })
      .returning("*");

    return warning;
  });
};

const resolveReportWithAction = async ({
  reportId,
  targetType,
  targetId,
  action,
  reason,
  adminUserId,
}) => {
  return db.transaction(async (trx) => {
    if (action === "block_content") {
      await blockTargetContent(targetType, targetId, trx);
    } else if (["warn_user", "restrict_user", "ban_user"].includes(action)) {
      const ownerId = await findTargetOwnerUserId(targetType, targetId, trx);
      if (ownerId) {
        const statusMap = {
          warn_user: null,
          restrict_user: "restricted",
          ban_user: "suspended",
        };
        if (statusMap[action]) {
          await trx("users")
            .where({ id: ownerId, is_deleted: false })
            .update({ status: statusMap[action], updated_at: trx.fn.now() });
        }
        await trx("community_warnings").insert({
          user_id: ownerId,
          report_id: reportId,
          action_type: action.replace("_user", ""),
          reason,
          issued_by: adminUserId,
        });
      }
    }

    await trx("community_reports")
      .where({ id: reportId })
      .update({
        status: action === "dismiss" ? "Dismissed" : "Resolved",
        action_taken: action,
        reviewed_by: adminUserId,
        reviewed_at: trx.fn.now(),
        updated_at: trx.fn.now(),
      });

    return findReportById(reportId, trx);
  });
};

module.exports = {
  listFeedPosts,
  findFeedPostById,
  setFeedPostDeletedAt,
  listBlogs,
  findBlogById,
  updateBlog,
  listGroups,
  findGroupById,
  setGroupDeletedAt,
  listReports,
  findReportById,
  findUserById,
  moderateUserAndLog,
  resolveReportWithAction,
};
