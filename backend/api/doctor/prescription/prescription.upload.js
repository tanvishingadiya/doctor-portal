const fs = require("fs");
const path = require("path");
const { randomUUID } = require("crypto");
const multer = require("multer");

const PRIVATE_UPLOAD_DIR = path.resolve(__dirname, "../../../private_uploads/doctor-prescriptions");
fs.mkdirSync(PRIVATE_UPLOAD_DIR, { recursive: true });

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, callback) => callback(null, PRIVATE_UPLOAD_DIR),
    filename: (_req, _file, callback) => callback(null, `${randomUUID()}.pdf`),
  }),
  limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 0, parts: 1 },
  fileFilter: (_req, file, callback) => {
    if (file.mimetype !== "application/pdf" || path.extname(file.originalname).toLowerCase() !== ".pdf") {
      return callback(new Error("Only PDF reports are allowed."));
    }
    return callback(null, true);
  },
});

const reportUpload = (req, res, next) => upload.single("file")(req, res, async (error) => {
  if (error) {
    error.status = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
    return next(error);
  }
  if (!req.file) return next(Object.assign(new Error("PDF report file is required."), { status: 400 }));
  try {
    const handle = await fs.promises.open(req.file.path, "r");
    const header = Buffer.alloc(5);
    try {
      const { bytesRead } = await handle.read(header, 0, 5, 0);
      if (header.subarray(0, bytesRead).toString() !== "%PDF-") throw Object.assign(new Error("Uploaded file is not a valid PDF."), { status: 400 });
    } finally {
      await handle.close();
    }
    return next();
  } catch (verificationError) {
    await fs.promises.unlink(req.file.path).catch(() => {});
    return next(verificationError);
  }
});

const resolveReport = (key) => {
  if (typeof key !== "string" || !/^[0-9a-f-]{36}\.pdf$/i.test(key)) {
    throw Object.assign(new Error("Report file not found."), { status: 404 });
  }
  return path.join(PRIVATE_UPLOAD_DIR, key);
};

const removeReport = async (key) => {
  if (!key) return;
  await fs.promises.unlink(resolveReport(key)).catch((error) => {
    if (error.code !== "ENOENT") throw error;
  });
};

module.exports = { reportUpload, resolveReport, removeReport };
