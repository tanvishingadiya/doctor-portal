// -------------------------------------------------------- All Imports -------------------------------------------------------- //

const multer = require("multer");
const path = require("path");


// -------------------------------------------------------- Upload Configuration -------------------------------------------------------- //

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const MAX_VOICE_DURATION = 1800000;

const ATTACHMENT_TYPES = {

  "application/pdf": [".pdf"],

  "image/jpeg": [".jpg", ".jpeg"],

  "image/png": [".png"]

};

const VOICE_TYPES = {

  "audio/webm": [".webm"],

  "audio/ogg": [".ogg", ".opus"],

  "audio/wav": [".wav"],

  "audio/mp4": [".mp4", ".m4a"]

};


// -------------------------------------------------------- Multer Configuration -------------------------------------------------------- //

const upload = multer({

  storage: multer.memoryStorage(),

  limits: {

    fileSize: MAX_FILE_SIZE,

    files: 1,

    fields: 5,

    fieldSize: 16 * 1024,

    parts: 6

  }

});


// -------------------------------------------------------- Send Upload Error -------------------------------------------------------- //

const sendError = (res, status, message) => {

  return res.status(status).json({

    success: false,

    message

  });

};


// -------------------------------------------------------- Normalize MIME Type -------------------------------------------------------- //

const normalizeMimeType = (mimeType) => {

  const value = String(mimeType || "")
    .split(";")[0]
    .trim()
    .toLowerCase();

  if (value === "audio/x-wav") {

    return "audio/wav";

  }

  return value;

};


// -------------------------------------------------------- Validate File Signature -------------------------------------------------------- //

const validateFileSignature = (buffer, mimeType) => {

  if (!Buffer.isBuffer(buffer) || buffer.length === 0) {

    return false;

  }

  switch (mimeType) {

    case "application/pdf":

      return buffer.length >= 5 &&
        buffer.subarray(0, 5).toString() === "%PDF-";


    case "image/jpeg":

      return buffer.length >= 3 &&
        buffer[0] === 0xff &&
        buffer[1] === 0xd8 &&
        buffer[2] === 0xff;


    case "image/png":

      return buffer.length >= 8 &&
        buffer.subarray(0, 8).equals(

          Buffer.from([
            0x89, 0x50, 0x4e, 0x47,
            0x0d, 0x0a, 0x1a, 0x0a
          ])

        );


    case "audio/webm":

      return buffer.length >= 4 &&
        buffer.subarray(0, 4).equals(

          Buffer.from([
            0x1a, 0x45, 0xdf, 0xa3
          ])

        );


    case "audio/ogg":

      return buffer.length >= 4 &&
        buffer.subarray(0, 4).toString() === "OggS";


    case "audio/wav":

      return buffer.length >= 12 &&
        buffer.subarray(0, 4).toString() === "RIFF" &&
        buffer.subarray(8, 12).toString() === "WAVE";


    case "audio/mp4":

      return buffer.length >= 12 &&
        buffer.subarray(4, 8).toString() === "ftyp";


    default:

      return false;

  }

};


// -------------------------------------------------------- Validate File Name -------------------------------------------------------- //

const validateFileName = (originalName) => {

  if (
    typeof originalName !== "string" ||
    /[\x00-\x1F\x7F]/.test(originalName)
  ) {

    return null;

  }

  const fileName = path.posix.basename(
    originalName.replace(/\\/g, "/")
  ).trim();

  if (
    !fileName ||
    fileName.length > 255 ||
    fileName === "." ||
    fileName === ".."
  ) {

    return null;

  }

  return fileName;

};


// -------------------------------------------------------- Validate Voice Duration -------------------------------------------------------- //

const validateVoiceDuration = (value) => {

  if (value === undefined || value === "") {

    return null;

  }

  if (
    typeof value !== "string" ||
    !/^\d+$/.test(value)
  ) {

    throw new Error("Invalid voice duration");

  }

  const duration = Number(value);

  if (
    !Number.isSafeInteger(duration) ||
    duration <= 0 ||
    duration > MAX_VOICE_DURATION
  ) {

    throw new Error(
      "Voice duration must be between 1 and 1800000 milliseconds"
    );

  }

  return duration;

};


// -------------------------------------------------------- Create Upload Middleware -------------------------------------------------------- //

const createUploadMiddleware = (messageType) => {

  return (req, res, next) => {

    // Allow local development uploads only.
    if (
      process.env.NODE_ENV === "production" ||
      process.env.HELP_LOCAL_UPLOAD !== "1"
    ) {

      return sendError(
        res,
        503,
        "Help file uploads are currently unavailable"
      );

    }


    // Validate request content type.
    if (!req.is("multipart/form-data")) {

      return sendError(
        res,
        415,
        "Content-Type must be multipart/form-data"
      );

    }


    upload.single("file")(req, res, (error) => {

      // Handle Multer errors.
      if (error) {

        if (error.code === "LIMIT_FILE_SIZE") {

          return sendError(
            res,
            413,
            "File size must not exceed 10 MB"
          );

        }

        if (error instanceof multer.MulterError) {

          return sendError(
            res,
            400,
            "Invalid file upload request"
          );

        }

        return sendError(
          res,
          400,
          "Unable to process uploaded file"
        );

      }


      // Validate file availability.
      if (
        !req.file ||
        !Buffer.isBuffer(req.file.buffer) ||
        req.file.size <= 0 ||
        req.file.buffer.length !== req.file.size
      ) {

        return sendError(
          res,
          400,
          "A valid file is required"
        );

      }


      // Validate original file name.
      const fileName = validateFileName(
        req.file.originalname
      );

      if (!fileName) {

        return sendError(
          res,
          400,
          "Invalid file name"
        );

      }


      // Validate MIME type and extension.
      const mimeType = normalizeMimeType(
        req.file.mimetype
      );

      const extension = path.extname(
        fileName
      ).toLowerCase();

      const allowedTypes = messageType === "Voice"
        ? VOICE_TYPES
        : ATTACHMENT_TYPES;

      if (
        !Object.prototype.hasOwnProperty.call(
          allowedTypes,
          mimeType
        ) ||
        !allowedTypes[mimeType].includes(extension)
      ) {

        return sendError(
          res,
          415,
          "Unsupported file type"
        );

      }


      // Validate actual file signature.
      if (
        !validateFileSignature(
          req.file.buffer,
          mimeType
        )
      ) {

        return sendError(
          res,
          415,
          "File content does not match its declared type"
        );

      }


      // Validate optional voice duration.
      let duration_ms = null;

      if (messageType === "Voice") {

        try {

          duration_ms = validateVoiceDuration(
            req.body.duration_ms
          );

        } catch (error) {

          return sendError(
            res,
            400,
            error.message
          );

        }

      } else if (req.body.duration_ms !== undefined) {

        return sendError(
          res,
          400,
          "Duration is allowed only for voice messages"
        );

      }


      // Prepare validated file data.
      req.validatedFile = {

        original_filename: fileName,

        mime_type: mimeType,

        file_size: req.file.size,

        buffer: req.file.buffer,

        duration_ms

      };

      return next();

    });

  };

};


// -------------------------------------------------------- Attachment Upload Middleware -------------------------------------------------------- //

const uploadAttachment = createUploadMiddleware(
  "Attachment"
);


// -------------------------------------------------------- Voice Upload Middleware -------------------------------------------------------- //

const uploadVoice = createUploadMiddleware(
  "Voice"
);


// -------------------------------------------------------- All Exports -------------------------------------------------------- //

module.exports = {

  uploadAttachment,

  uploadVoice,

  MAX_FILE_SIZE,

  MAX_VOICE_DURATION

};