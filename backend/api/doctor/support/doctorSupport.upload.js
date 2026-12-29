const fs = require("fs");
const path = require("path");
const { randomUUID } = require("crypto");
const multer = require("multer");

const { UPLOAD_DIR: PRIVATE_UPLOAD_DIR } = require("../../../middleware/upload.middleware");

fs.mkdirSync(PRIVATE_UPLOAD_DIR, { recursive: true });

const FILE_TYPES = {
  "application/pdf": { extensions: [".pdf"], storedExtension: ".pdf" },
  "image/png": { extensions: [".png"], storedExtension: ".png" },
  "image/jpeg": {
    extensions: [".jpg", ".jpeg"],
    storedExtension: ".jpg",
  },
};

const storage = multer.diskStorage({
  destination: (_req, _file, callback) =>
    callback(null, PRIVATE_UPLOAD_DIR),

  filename: (_req, file, callback) =>
    callback(null, `${randomUUID()}${FILE_TYPES[file.mimetype].storedExtension}`),
});

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
    fields: 0,
    parts: 1,
  },
  fileFilter: (_req, file, callback) => {
    const type = FILE_TYPES[file.mimetype];
    const ext = path.extname(file.originalname).toLowerCase();

    if (!type || !type.extensions.includes(ext)) {
      return callback(new Error("Only PDF, PNG and JPG files are allowed."));
    }

    return callback(null, true);
  },
});

const resolveStorageKey = (key) => {
  if (
    typeof key !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(pdf|png|jpg)$/i.test(key)
  ) {
    const error = new Error("File not found.");
    error.status = 404;
    throw error;
  }

  return path.join(PRIVATE_UPLOAD_DIR, key);
};

const unlinkStorageKey = async (key) => {
  try {
    await fs.promises.unlink(resolveStorageKey(key));
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
};

const verifyFileSignature = async (file) => {
  const handle = await fs.promises.open(file.path, "r");

  try {
    const header = Buffer.alloc(8);
    const { bytesRead } = await handle.read(header, 0, 8, 0);
    const bytes = header.subarray(0, bytesRead);

    const valid =
      (file.mimetype === "application/pdf" &&
        bytes.subarray(0, 5).toString() === "%PDF-") ||
      (file.mimetype === "image/png" &&
        bytes.equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) ||
      (file.mimetype === "image/jpeg" &&
        bytes.length >= 3 &&
        bytes[0] === 0xff &&
        bytes[1] === 0xd8 &&
        bytes[2] === 0xff);

    if (!valid) {
      const error = new Error("File content does not match its type.");
      error.status = 400;
      throw error;
    }
  } finally {
    await handle.close();
  }
};

const attachmentUpload = (req, res, next) => {
  upload.single("file")(req, res, async (error) => {
    if (error) {
      error.status = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
      return next(error);
    }

    if (!req.file) {
      const missing = new Error("Attachment file is required.");
      missing.status = 400;
      return next(missing);
    }

    try {
      await verifyFileSignature(req.file);
      return next();
    } catch (verificationError) {
      try {
        await unlinkStorageKey(req.file.filename);
      } catch (cleanupError) {
        return next(cleanupError);
      }

      return next(verificationError);
    }
  });
};

module.exports = {
  attachmentUpload,
  resolveStorageKey,
  unlinkStorageKey,
};
