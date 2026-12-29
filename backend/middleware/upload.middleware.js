const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const multer = require("multer");

const PROVIDER_UPLOAD_DIR = path.resolve(__dirname, "../uploads/providers");
const COMMUNITY_UPLOAD_DIR = path.resolve(__dirname, "../uploads/community");
const UPLOAD_DIR = path.resolve(__dirname, "../uploads/support-tickets");
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const SUPPORT_MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;
const MAX_FILES_PER_MESSAGE = 5;

const PROVIDER_MIME_TO_EXT = {
  "application/pdf": ".pdf",
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

const COMMUNITY_IMAGE_MIME_TO_EXT = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

const COMMUNITY_ATTACHMENT_MIME_TO_EXT = {
  ...COMMUNITY_IMAGE_MIME_TO_EXT,
  "application/pdf": ".pdf",
  "application/msword": ".doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ".docx",
  "audio/mpeg": ".mp3",
  "audio/wav": ".wav",
  "audio/ogg": ".ogg",
  "audio/mp4": ".m4a",
  "audio/webm": ".webm",
};

const SUPPORT_ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/plain",
  "audio/webm",
  "audio/ogg",
  "audio/mpeg",
  "audio/mp4",
  "audio/wav",
];

const ensureUploadDir = (dirPath) => {
  if (!fs.existsSync(dirPath)) fs.mkdirSync(dirPath, { recursive: true });
};

const createDiskStorage = (targetDir, mimeToExtMap, fallbackPrefix) =>
  multer.diskStorage({
    destination: (_req, _file, cb) => {
      ensureUploadDir(targetDir);
      cb(null, targetDir);
    },
    filename: (_req, file, cb) => {
      const ext = mimeToExtMap[file.mimetype] || path.extname(file.originalname || "").toLowerCase();
      const safeField = String(file.fieldname || fallbackPrefix).replace(/[^a-zA-Z0-9_-]/g, "");
      const uniqueSuffix = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}`;
      cb(null, `${safeField}-${uniqueSuffix}${ext}`);
    },
  });

const createFileFilter = (mimeToExtMap, errorMessage) => (_req, file, cb) => {
  if (!mimeToExtMap[file.mimetype]) {
    const error = new Error(errorMessage);
    error.status = 400;
    return cb(error);
  }
  return cb(null, true);
};

const handleMulterError = (err, res, next) => {
  if (!err) return next();
  if (err instanceof multer.MulterError) {
    return res.status(400).json({
      success: false,
      message: err.code === "LIMIT_FILE_SIZE" ? "File size exceeds the 5MB limit." : err.message || "File upload error.",
    });
  }
  return res.status(err.status || 400).json({ success: false, message: err.message || "Invalid file upload." });
};

const createOptionalSingleUpload = ({ targetDir, mimeToExtMap, fallbackPrefix, fieldName, errorMessage }) => {
  const uploader = multer({
    storage: createDiskStorage(targetDir, mimeToExtMap, fallbackPrefix),
    fileFilter: createFileFilter(mimeToExtMap, errorMessage),
    limits: { fileSize: MAX_FILE_SIZE_BYTES },
  }).single(fieldName);

  return (req, res, next) => {
    const contentType = req.headers["content-type"] || "";
    if (!contentType.toLowerCase().includes("multipart/form-data")) return next();
    return uploader(req, res, (err) => handleMulterError(err, res, next));
  };
};

const PROVIDER_DOCUMENT_FIELDS = [
  { name: "medical_license_document", maxCount: 1 },
  { name: "qualification_certificates", maxCount: 1 },
  { name: "government_id", maxCount: 1 },
];

const providerUpload = multer({
  storage: createDiskStorage(PROVIDER_UPLOAD_DIR, PROVIDER_MIME_TO_EXT, "document"),
  fileFilter: createFileFilter(PROVIDER_MIME_TO_EXT, "Invalid file type. Only PDF, JPG, PNG, and WEBP files are allowed."),
  limits: { fileSize: MAX_FILE_SIZE_BYTES },
});

const uploadProviderDocuments = (req, res, next) => {
  const contentType = req.headers["content-type"] || "";
  if (!contentType.toLowerCase().includes("multipart/form-data")) return next();
  return providerUpload.fields(PROVIDER_DOCUMENT_FIELDS)(req, res, (err) => handleMulterError(err, res, next));
};

const uploadCommunityPostImage = createOptionalSingleUpload({
  targetDir: COMMUNITY_UPLOAD_DIR,
  mimeToExtMap: COMMUNITY_IMAGE_MIME_TO_EXT,
  fallbackPrefix: "post",
  fieldName: "image",
  errorMessage: "Invalid image type. Only JPG, PNG, WEBP, and GIF are allowed.",
});

const uploadCommunityCommentAttachment = createOptionalSingleUpload({
  targetDir: COMMUNITY_UPLOAD_DIR,
  mimeToExtMap: COMMUNITY_ATTACHMENT_MIME_TO_EXT,
  fallbackPrefix: "attachment",
  fieldName: "attachment",
  errorMessage: "Invalid attachment type. Only images, PDF, DOC/DOCX, and audio files are allowed.",
});

const supportStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    ensureUploadDir(UPLOAD_DIR);
    cb(null, UPLOAD_DIR);
  },
  filename: (_req, file, cb) =>
    cb(
      null,
      `${crypto.randomUUID()}${path.extname(file.originalname).toLowerCase().slice(0, 10)}`
    ),
});

const supportUpload = multer({
  storage: supportStorage,
  limits: { fileSize: SUPPORT_MAX_FILE_SIZE_BYTES, files: MAX_FILES_PER_MESSAGE },
  fileFilter: (_req, file, cb) => {
    if (SUPPORT_ALLOWED_MIME_TYPES.includes(file.mimetype)) return cb(null, true);
    const err = new Error(`File type ${file.mimetype} is not allowed`);
    err.statusCode = 400;
    err.status = 400;
    return cb(err);
  },
});

const uploadSupportFiles = (req, res, next) => {
  supportUpload.array("files", MAX_FILES_PER_MESSAGE)(req, res, (err) => {
    if (!err) return next();
    if (err instanceof multer.MulterError) {
      err.statusCode = 400;
      err.status = 400;
      if (err.code === "LIMIT_FILE_SIZE") {
        err.message = `Each file must be ${SUPPORT_MAX_FILE_SIZE_BYTES / 1024 / 1024} MB or smaller`;
      }
      if (err.code === "LIMIT_FILE_COUNT" || err.code === "LIMIT_UNEXPECTED_FILE") {
        err.message = `You can attach up to ${MAX_FILES_PER_MESSAGE} files per message`;
      }
    }
    return next(err);
  });
};

const getProviderDocumentUrl = (filename) =>
  filename ? `/api/admin/files/providers/${encodeURIComponent(filename)}` : null;
const getCommunityFileUrl = (filename) =>
  filename ? `/uploads/community/${encodeURIComponent(filename)}` : null;

module.exports = {
  PROVIDER_UPLOAD_DIR,
  COMMUNITY_UPLOAD_DIR,
  UPLOAD_DIR,
  uploadProviderDocuments,
  getProviderDocumentUrl,
  uploadCommunityPostImage,
  uploadCommunityCommentAttachment,
  getCommunityFileUrl,
  uploadSupportFiles,
};
