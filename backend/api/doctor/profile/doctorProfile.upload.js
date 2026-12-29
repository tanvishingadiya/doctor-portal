const fs = require("fs");
const path = require("path");
const { randomUUID } = require("crypto");
const multer = require("multer");

const PRIVATE_UPLOAD_DIR = path.resolve(
  __dirname,
  "../../../private_uploads/doctor-profile"
);

fs.mkdirSync(PRIVATE_UPLOAD_DIR, { recursive: true });

const FILE_TYPES = {
  "application/pdf": { extensions: [".pdf"], storedExtension: ".pdf" },
  "image/png": { extensions: [".png"], storedExtension: ".png" },
  "image/jpeg": {
    extensions: [".jpg", ".jpeg"],
    storedExtension: ".jpg",
  },
};

const makeUploadMiddleware = ({ imagesOnly = false } = {}) => {
  const allowedTypes = imagesOnly
    ? Object.fromEntries(
        Object.entries(FILE_TYPES).filter(([mime]) => mime.startsWith("image/"))
      )
    : FILE_TYPES;

  const storage = multer.diskStorage({
    destination: (_req, _file, callback) =>
      callback(null, PRIVATE_UPLOAD_DIR),
    filename: (_req, file, callback) => {
      const fileType = allowedTypes[file.mimetype];
      if (!fileType) return callback(new Error("Unsupported file type"));
      return callback(null, `${randomUUID()}${fileType.storedExtension}`);
    },
  });

  const upload = multer({
    storage,
    limits: {
      fileSize: 5 * 1024 * 1024,
      files: 1,
      // Accept one file and at most one small multipart metadata field.
      fields: 1,
      fieldSize: 1024,
      parts: 2,
    },
    fileFilter: (_req, file, callback) => {
      const fileType = allowedTypes[file.mimetype];
      const extension = path.extname(file.originalname || "").toLowerCase();

      if (!fileType || !fileType.extensions.includes(extension)) {
        return callback(
          new Error(
            imagesOnly
              ? "Upload a PNG or JPG photo (5 MB maximum)."
              : "Upload a PDF, PNG, or JPG file (5 MB maximum)."
          )
        );
      }

      return callback(null, true);
    },
  });

  return (req, res, next) => {
    upload.single("file")(req, res, (error) => {
      if (!error) return next();
      error.status = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
      return next(error);
    });
  };
};

const documentUpload = makeUploadMiddleware();
const photoUpload = makeUploadMiddleware({ imagesOnly: true });

const unlinkStorageKey = async (storageKey) => {
  if (!storageKey || path.basename(storageKey) !== storageKey) return;

  try {
    await fs.promises.unlink(path.join(PRIVATE_UPLOAD_DIR, storageKey));
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
};

const resolveStorageKey = (storageKey) => {
  if (
    typeof storageKey !== "string" ||
    path.basename(storageKey) !== storageKey ||
    !/^[0-9a-f-]+\.(pdf|png|jpg)$/i.test(storageKey)
  ) {
    const error = new Error("File not found");
    error.status = 404;
    throw error;
  }

  return path.join(PRIVATE_UPLOAD_DIR, storageKey);
};

const verifyFileSignature = async (file) => {
  const handle = await fs.promises.open(file.path, "r");

  try {
    const header = Buffer.alloc(8);
    const { bytesRead } = await handle.read(header, 0, header.length, 0);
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
      const error = new Error(
        "The uploaded file content does not match its file type."
      );
      error.status = 400;
      throw error;
    }
  } finally {
    await handle.close();
  }
};

module.exports = {
  PRIVATE_UPLOAD_DIR,
  documentUpload,
  photoUpload,
  unlinkStorageKey,
  resolveStorageKey,
  verifyFileSignature,
};
