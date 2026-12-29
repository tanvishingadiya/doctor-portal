// HTTP controller for the Notification page
const notificationService = require("./notification.service");

// GET /api/notifications (tabs + search + unread count + empty state)
const getNotifications = async (req, res, next) => {
  try {
    const data = await notificationService.getNotificationPageData(
      req.user,
      req.query
    );

    return res.status(200).json({
      success: true,
      message: data.is_empty
        ? data.empty_message
        : "Notifications fetched successfully",
      data,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getNotifications,
};
