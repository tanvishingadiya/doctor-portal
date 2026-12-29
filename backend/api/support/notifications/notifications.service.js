const model = require("./notifications.model");
const emailService = require("../../../services/email.service");

const httpError = (statusCode, message) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  err.status = statusCode;
  return err;
};

const formatNotification = (n) => ({
  id: n.id,
  ticketId: n.ticket_id,
  ticketCode: n.ticket_code || null,
  type: n.notification_type,
  title: n.title,
  message: n.message,
  deliveryChannel: n.delivery_channel,
  deliveryStatus: n.delivery_status,
  isRead: n.is_read,
  readAt: n.read_at,
  createdAt: n.created_at,
});

const sendEmailAfterCommit = ({ emailRecipientId, targetEvent }) => {
  setImmediate(async () => {
    try {
      const contact = await model.findUserNotificationContact(emailRecipientId);
      if (!contact?.email) return;

      const result = await emailService.sendSupportNotificationEmail({
        to: contact.email,
        subject: `[Param TeleMed Support] ${targetEvent.title}`,
        text: targetEvent.message,
        html: `<p>Hi ${contact.first_name || "there"},</p><p>${targetEvent.message}</p>`,
      });

      await model.createNotifications([
        {
          recipient_id: emailRecipientId,
          ticket_id: targetEvent.ticketId || null,
          notification_type: targetEvent.type,
          title: targetEvent.title,
          message: targetEvent.message,
          delivery_channel: "email",
          delivery_status: result.sent ? "sent" : "failed",
        },
      ]);
    } catch (_err) {
      // Non-blocking background email notification
    }
  });
};

const dispatchNotifications = async (
  events,
  { trx, preferredContactMethodCode = null, emailRecipientId = null } = {}
) => {
  if (!events || events.length === 0) return [];

  const rows = events.map((e) => ({
    recipient_id: e.recipientId,
    ticket_id: e.ticketId || null,
    notification_type: e.type,
    title: e.title,
    message: e.message,
    delivery_channel: e.deliveryChannel || "in_app",
    delivery_status: e.deliveryStatus || "sent",
  }));

  const inserted = await model.createNotifications(rows, trx);

  if (preferredContactMethodCode === "EMAIL" && emailRecipientId) {
    const targetEvent = events.find((e) => Number(e.recipientId) === Number(emailRecipientId));
    if (targetEvent) {
      sendEmailAfterCommit({ emailRecipientId, targetEvent });
    }
  }

  return inserted;
};

const notifyAdmins = async ({ ticketId, type, title, message }, trx) => {
  const adminIds = await model.findActiveUserIdsByRole("admin", trx);
  if (!adminIds.length) return [];
  return dispatchNotifications(
    adminIds.map((id) => ({
      recipientId: id,
      ticketId,
      type,
      title,
      message,
    })),
    { trx }
  );
};

const listNotifications = async (userId, query) => {
  const page = Number(query.page) > 0 ? Number(query.page) : 1;
  const limit = Number(query.limit) > 0 ? Math.min(Number(query.limit), 50) : 10;
  const unreadOnly = String(query.unreadOnly || "").toLowerCase() === "true";

  const { rows, total } = await model.listForUser(userId, { unreadOnly, page, limit });
  return {
    notifications: rows.map(formatNotification),
    pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
};

const getUnreadCount = async (userId) => ({
  unreadCount: await model.countUnread(userId),
});

const markAsRead = async (userId, notificationId) => {
  const updated = await model.markRead(userId, Number(notificationId));
  if (!updated) throw httpError(404, "Notification not found");
  return formatNotification(updated);
};

const markAllAsRead = async (userId) => {
  await model.markAllRead(userId);
  return { unreadCount: 0 };
};

module.exports = {
  dispatchNotifications,
  notifyAdmins,
  listNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
};
