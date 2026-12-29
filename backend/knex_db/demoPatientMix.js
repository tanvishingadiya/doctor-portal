const { createHash } = require("node:crypto");

// Stable random ordering independent of the directory's alphabetical sort.
const rank = (group, email) =>
  createHash("sha256").update(group + ":" + email).digest().readUInt32BE();

module.exports = { rank };
