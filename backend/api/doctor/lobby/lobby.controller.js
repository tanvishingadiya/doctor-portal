const service = require("./lobby.service");

const list = async (req, res, next) => {
  try {
    const date = req.query.date || new Intl.DateTimeFormat("en-CA", { timeZone: process.env.APP_TIME_ZONE || "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
    const items = await service.list(req.user, date);
    return res.json({ success: true, data: { items, total: items.length, date } });
  } catch (error) { return next(error); }
};

module.exports = { list };
