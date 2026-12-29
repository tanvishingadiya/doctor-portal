const scheduleService = require("./schedule.service");

const createRule = async (req, res) => {
  try {
    const rule = await scheduleService.createRule(req.user.id, req.scheduleRule);
    return res.status(201).json({ success: true, data: rule });
  } catch (error) {
    if (error.status === 403) {
      return res.status(403).json({ success: false, message: error.message });
    }

    if (error.code === "23505" && ["doctor_schedule_dated_window_unique", "doctor_schedule_recurring_window_unique"].includes(error.constraint)) {
      return res.status(409).json({ success: false, message: "This schedule rule already exists" });
    }

    console.error("Failed to create doctor schedule rule", { code: error.code || "INTERNAL_ERROR" });
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

const listRules = async (req, res, next) => {
  try {
    const rules = await scheduleService.listRules(req.user.id);
    return res.json({ success: true, data: rules });
  } catch (error) {
    return next(error);
  }
};


const changeRule = async (req, res, next) => {
  try {
    const deleting = req.method === "DELETE";
    if (!deleting && !req.scheduleRule) return res.sendStatus(400);
    const data = await scheduleService.changeRule(req.user.id, Number(req.params.id),
      deleting ? null : req.scheduleRule);
    return deleting ? res.status(204).end() : res.json({ success: true, data });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({ success: false, message: "This schedule rule already exists" });
    }
    return next(error);
  }
};

module.exports = { createRule, listRules, changeRule };
