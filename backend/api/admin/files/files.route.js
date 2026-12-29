const fs = require("fs");
const path = require("path");
const express = require("express");
const router = express.Router();

const {
  authenticate,
  authorizeRoles,
} = require("../../../middleware/auth.middleware");
const { PROVIDER_UPLOAD_DIR } = require("../../../middleware/upload.middleware");

const SAFE_FILENAME_REGEX = /^[a-zA-Z0-9._-]+$/;

router.use(authenticate, authorizeRoles("Admin"));

router.get("/providers/:filename", (req, res, next) => {
  const { filename } = req.params;

  if (!filename || !SAFE_FILENAME_REGEX.test(filename) || filename.includes("..")) {
    return res.status(400).json({
      success: false,
      message: "Invalid filename",
    });
  }

  const resolvedPath = path.resolve(PROVIDER_UPLOAD_DIR, filename);
  const resolvedDir = path.resolve(PROVIDER_UPLOAD_DIR);

  if (!resolvedPath.startsWith(resolvedDir + path.sep)) {
    return res.status(400).json({
      success: false,
      message: "Invalid file path",
    });
  }

  if (!fs.existsSync(resolvedPath)) {
    return res.status(404).json({
      success: false,
      message: "Document not found",
    });
  }

  return res.sendFile(resolvedPath, (err) => {
    if (err) {
      return next(err);
    }
  });
});

module.exports = router;
