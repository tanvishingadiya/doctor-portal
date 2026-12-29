const service = require("./notifications.service");
const wrap = (fn) => async (req, res, next) => {
  try { return await fn(req, res); } catch (error) { return next(error); }
};
module.exports = {
  create: wrap(async (req, res) => res.status(201).json({ success: true, message: "Notification campaign processed", data: await service.createCampaign(req.user.id, req.body) })),
  list: wrap(async (req, res) => { const result = await service.listCampaigns(req.user.id, req.query); return res.status(200).json({ success: true, message: "Notification campaigns fetched", data: result.campaigns, pagination: result.pagination }); }),
};
