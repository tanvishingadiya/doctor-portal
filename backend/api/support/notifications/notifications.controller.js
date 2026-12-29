const service = require("./notifications.service");

const wrap = (fn) => async (req, res, next) => {
  try {
    await fn(req, res, next);
  } catch (err) {
    next(err);
  }
};

const list = wrap(async (req, res) => {
  const data = await service.listNotifications(req.user.id, req.query);
  res.status(200).json({
    success: true,
    data: { notifications: data.notifications },
    pagination: data.pagination,
  });
});

const unreadCount = wrap(async (req, res) => {
  const data = await service.getUnreadCount(req.user.id);
  res.status(200).json({ success: true, data });
});

const markRead = wrap(async (req, res) => {
  const data = await service.markAsRead(req.user.id, req.params.id);
  res.status(200).json({ success: true, message: "Notification marked as read", data });
});

const markAllRead = wrap(async (req, res) => {
  const data = await service.markAllAsRead(req.user.id);
  res.status(200).json({ success: true, message: "All notifications marked as read", data });
});

module.exports = { list, unreadCount, markRead, markAllRead };
