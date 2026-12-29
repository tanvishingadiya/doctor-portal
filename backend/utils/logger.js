
const fs = require("fs");
const path = require("path");
const morgan = require("morgan");

const logsDirectory = path.join(__dirname, "../logs");

if (!fs.existsSync(logsDirectory)) {
  fs.mkdirSync(logsDirectory, { recursive: true });
}

const accessLogStream = fs.createWriteStream(
  path.join(logsDirectory, "access.log"),
  { flags: "a" }
);

const requestLogger = morgan("combined", {
  stream: accessLogStream,
});

module.exports = requestLogger;
