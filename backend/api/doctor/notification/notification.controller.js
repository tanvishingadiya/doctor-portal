const service = require("./notification.service");

const handle = (action) => async (req, res, next) => {
  try {
    const data = await action(req);
    return res.status(200).json({ success: true, data });
  } catch (error) {
    return next(error);
  }
};

const list = handle((req) => service.list(req.user, req.notificationInput));
const unreadCount = handle((req) => service.getUnreadCount(req.user));
const markRead = handle((req) => service.markRead(req.user, req.params.notificationId));
const markAllRead = handle((req) => service.markAllRead(req.user));

module.exports = { list, unreadCount, markRead, markAllRead };
