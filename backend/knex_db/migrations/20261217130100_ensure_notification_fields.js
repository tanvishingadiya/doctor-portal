exports.up = require("../ensureNotificationFields");

// These fields and the trigger are shared with the patient portal integration.
// Rolling back this standalone compatibility step must preserve existing notifications.
exports.down = async function () {};
