const db = require("../../../knex_db/db");
const resolveRecipients = async ({ audience, region, limit }) => {
  const q = db("users as u").join("roles as r", "r.id", "u.role_id")
    .where("u.status", "active").where("u.is_deleted", false)
    .whereIn(db.raw("lower(r.name)"), ["doctor", "patient"]);
  q.andWhere((builder) => {
    if (audience === "ALL_USERS") builder.whereExists(db("doctor").select(db.raw("1")).whereRaw("doctor.user_id = u.id")).orWhereExists(db("patient").select(db.raw("1")).whereRaw("patient.user_id = u.id"));
    if (audience === "PROVIDERS") builder.whereRaw("lower(r.name) = ?", ["doctor"]).whereExists(db("doctor").select(db.raw("1")).whereRaw("doctor.user_id = u.id"));
    if (audience === "PATIENTS") builder.whereRaw("lower(r.name) = ?", ["patient"]).whereExists(db("patient").select(db.raw("1")).whereRaw("patient.user_id = u.id"));
    if (audience === "SPECIFIC_REGION") builder.whereExists(db("doctor").select(db.raw("1")).whereRaw("doctor.user_id = u.id")).orWhereExists(db("patient").select(db.raw("1")).whereRaw("patient.user_id = u.id"));
  });
  if (audience === "SPECIFIC_REGION") q.whereRaw("lower(trim(u.country)) = lower(trim(?)) AND lower(trim(u.state)) = lower(trim(?))", [region.country, region.state]);
  return q.distinct("u.id", "u.email").limit(limit || 501);
};
const createCampaign = async (campaign, recipients) => db.transaction(async (trx) => {
  const [row] = await trx("admin_notification_campaigns").insert(campaign).onConflict(["created_by_admin_id", "idempotency_key"]).ignore().returning("*");
  if (!row) {
    const existing = await trx("admin_notification_campaigns").where({ created_by_admin_id: campaign.created_by_admin_id, idempotency_key: campaign.idempotency_key }).first();
    return { campaign: existing, duplicate: true };
  }
  if (recipients.length) await trx("admin_notification_deliveries").insert(recipients.map((recipient) => ({ campaign_id: row.id, recipient_user_id: recipient.id, channel: recipient.channel, delivery_status: recipient.channel === "IN_APP" ? "QUEUED" : "PENDING" })));
  return { campaign: row, duplicate: false };
});
const updateDelivery = (id, status, failure_code = null) => db("admin_notification_deliveries").where({ id }).update({ delivery_status: status, failure_code, attempted_at: db.fn.now(), delivered_at: status === "SENT" ? db.fn.now() : null });
const getDeliveries = (campaignId) => db("admin_notification_deliveries").where({ campaign_id: campaignId }).select("id", "recipient_user_id", "channel", "delivery_status");
const finishCampaign = (id, status) => db("admin_notification_campaigns").where({ id }).update({ status, completed_at: status === "PENDING" ? null : db.fn.now() });
const summarizeDeliveries = async (campaignIds) => {
  if (!campaignIds.length) return new Map();
  const rows = await db("admin_notification_deliveries").whereIn("campaign_id", campaignIds).groupBy("campaign_id", "channel", "delivery_status").select("campaign_id", "channel", "delivery_status").count("id as count");
  const result = new Map();
  for (const row of rows) {
    if (!result.has(row.campaign_id)) result.set(row.campaign_id, {});
    const channels = result.get(row.campaign_id);
    channels[row.channel] ||= { sent: 0, failed: 0, pending: 0, queued: 0 };
    channels[row.channel][row.delivery_status.toLowerCase()] = Number(row.count);
  }
  return result;
};
const listCampaigns = async (adminId, { page, limit }) => {
  const base = db("admin_notification_campaigns").where({ created_by_admin_id: adminId });
  const [{ total }] = await base.clone().count("id as total");
  const rows = await base.clone().orderBy("created_at", "desc").orderBy("id", "desc").limit(limit).offset((page - 1) * limit);
  const summaries = await summarizeDeliveries(rows.map((row) => row.id));
  const campaigns = rows.map((row) => {
    const deliverySummary = summaries.get(row.id) || {};
    for (const channel of row.channels || []) deliverySummary[channel] ||= { sent: 0, failed: 0, pending: 0, queued: 0 };
    return { ...row, delivery_summary: deliverySummary };
  });
  return { campaigns, total: Number(total || 0) };
};
module.exports = { resolveRecipients, createCampaign, updateDelivery, getDeliveries, finishCampaign, summarizeDeliveries, listCampaigns };
