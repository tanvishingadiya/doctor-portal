const express = require("express");
const router = express.Router();

const logsController = require("./logs.controller");
const {
  authenticate,
  authorizeRoles,
} = require("../../../middleware/auth.middleware");
const {
  validateRequest,
  logIdParamValidator,
  listLogsValidator,
} = require("./logs.validator");

router.use(authenticate, authorizeRoles("Admin"));

router.get("/", listLogsValidator, validateRequest, logsController.listLogs);
router.get("/:id", logIdParamValidator, validateRequest, logsController.getLogById);

module.exports = router;
