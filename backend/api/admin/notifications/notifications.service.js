const model = require("./notifications.model");
const emailService = require("../../../services/email.service");
const MAX_RECIPIENTS = 500;
const serviceError = (status, message) => Object.assign(new Error(message), { status });
const escapeHtml = (value) => String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
const normalizeRegion = (region) => region ? { country: region.country.trim().toLowerCase(), state: region.state.trim().toLowerCase() } : null;
const completeDeliverySummary = (channels, summary = {}) => {
  for (const channel of channels) {
    summary[channel] = { sent: 0, failed: 0, queued: 0, pending: 0, ...(summary[channel] || {}) };
  }
  return summary;
};
const createCampaign = async (adminId, input) => {
  const recipients = await model.resolveRecipients({ ...input, limit: MAX_RECIPIENTS + 1 });
  if (recipients.length > MAX_RECIPIENTS) throw serviceError(413, `Campaign exceeds the maximum of ${MAX_RECIPIENTS} recipients`);
  const channels = [...new Set(input.channels)];
  const rows = recipients.flatMap((recipient) => channels.map((channel) => ({ ...recipient, channel })));
  const created = await model.createCampaign({
    created_by_admin_id: adminId,
    title: input.title.trim(), message: input.message.trim(), audience: input.audience,
    region: input.audience === "SPECIFIC_REGION" ? input.region : null,
    channels, idempotency_key: input.idempotencyKey,
    recipient_count: recipients.length,
    status: channels.includes("EMAIL") && rows.length ? "SENDING" : rows.length ? "PENDING" : "COMPLETED",
  }, rows);
  const campaign = created.campaign;
  if (created.duplicate) {
    const existingRegion = normalizeRegion(campaign.region);
    const requestedRegion = normalizeRegion(input.audience === "SPECIFIC_REGION" ? input.region : null);
    if (campaign.title !== input.title.trim() || campaign.message !== input.message.trim() || campaign.audience !== input.audience || JSON.stringify(campaign.channels) !== JSON.stringify(channels) || existingRegion?.country !== requestedRegion?.country || existingRegion?.state !== requestedRegion?.state) throw serviceError(409, "idempotencyKey was already used for a different campaign");
    const existing = await model.summarizeDeliveries([campaign.id]);
    return { id: campaign.id, title: campaign.title, message: campaign.message, audience: campaign.audience, region: campaign.region, channels: campaign.channels, recipientCount: campaign.recipient_count, status: campaign.status, createdAt: campaign.created_at, deliverySummary: completeDeliverySummary(campaign.channels, existing.get(campaign.id) || {}) };
  }
  if (channels.includes("EMAIL")) {
    for (const delivery of await model.getDeliveries(campaign.id)) {
      if (delivery.channel !== "EMAIL") continue;
      const recipient = recipients.find((r) => r.id === delivery.recipient_user_id);
      try {
        const result = await emailService.sendSupportNotificationEmail({ to: recipient.email, subject: input.title.trim(), text: input.message.trim(), html: `<h1>${escapeHtml(input.title.trim())}</h1><p>${escapeHtml(input.message.trim()).replace(/\n/g, "<br>")}</p>` });
        try { await model.updateDelivery(delivery.id, result.sent ? "SENT" : "FAILED", result.sent ? null : result.reason === "not_configured" ? "EMAIL_NOT_CONFIGURED" : "EMAIL_DELIVERY_FAILED"); }
        catch (_error) { throw serviceError(503, "Campaign delivery state could not be confirmed; campaign remains incomplete"); }
      } catch (error) {
        if (error.status === 503) throw error;
        try { await model.updateDelivery(delivery.id, "FAILED", "EMAIL_DELIVERY_FAILED"); }
        catch (_updateError) { throw serviceError(503, "Campaign delivery state could not be confirmed; campaign remains incomplete"); }
      }
    }
  }
  const finalRows = await model.getDeliveries(campaign.id);
  const failed = finalRows.some((row) => row.delivery_status === "FAILED");
  const queued = finalRows.some((row) => row.delivery_status === "QUEUED" || row.delivery_status === "PENDING");
  const finalStatus = queued ? "PENDING" : failed ? "COMPLETED_WITH_FAILURES" : "COMPLETED";
  try { await model.finishCampaign(campaign.id, finalStatus); }
  catch (_error) { throw serviceError(503, "Campaign delivery state could not be confirmed; campaign remains incomplete"); }
  const counts = finalRows.reduce((acc, row) => { acc[row.channel] ||= { sent: 0, failed: 0, pending: 0, queued: 0 }; acc[row.channel][row.delivery_status.toLowerCase()] += 1; return acc; }, completeDeliverySummary(channels));
  return { id: campaign.id, title: campaign.title, message: campaign.message, audience: campaign.audience, region: campaign.region, channels, recipientCount: recipients.length, status: finalStatus, createdAt: campaign.created_at, deliverySummary: counts };
};
const listCampaigns = async (adminId, query) => {
  const page = Number(query.page) || 1; const limit = Number(query.limit) || 20;
  const { campaigns, total } = await model.listCampaigns(adminId, { page, limit });
  return { campaigns, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
};
module.exports = { createCampaign, listCampaigns };
