const multer = require("multer");
const path = require("path");

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const FILE_TYPES = {
  "application/pdf": {
    type: "file",
    extensions: [".pdf"],
  },
  "image/png": {
    type: "image",
    extensions: [".png"],
  },
  "image/jpeg": {
    type: "image",
    extensions: [".jpg", ".jpeg"],
  },
  "audio/webm": {
    type: "audio",
    extensions: [".webm"],
  },
  "audio/ogg": {
    type: "audio",
    extensions: [".ogg", ".opus"],
  },
  "audio/mpeg": {
    type: "audio",
    extensions: [".mp3"],
  },
  "audio/mp4": {
    type: "audio",
    extensions: [".m4a", ".mp4"],
  },
  "audio/wav": {
    type: "audio",
    extensions: [".wav"],
  },
  "audio/x-wav": {
    type: "audio",
    extensions: [".wav"],
  },
};

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_FILE_SIZE,
    files: 1,
    fields: 1,
    parts: 2,
  },
  fileFilter: (req, file, callback) => {
    const mimeType = file.mimetype.split(";")[0].toLowerCase();
    const config = FILE_TYPES[mimeType];
    const extension = path.extname(file.originalname || "").toLowerCase();

    if (!config || !config.extensions.includes(extension)) {
      return callback(
        new Error("Upload a PDF, PNG, JPG, or supported audio file.")
      );
    }

    req.messageFileType = config.type;
    req.messageMimeType = mimeType;

    return callback(null, true);
  },
});

const hasValidSignature = (buffer, mimeType) => {
  if (mimeType === "application/pdf") {
    return buffer.subarray(0, 5).toString() === "%PDF-";
  }

  if (mimeType === "image/png") {
    return buffer.subarray(0, 8).equals(
      Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
    );
  }

  if (mimeType === "image/jpeg") {
    return (
      buffer.length >= 3 &&
      buffer[0] === 0xff &&
      buffer[1] === 0xd8 &&
      buffer[2] === 0xff
    );
  }

  if (mimeType === "audio/webm") {
    return buffer.subarray(0, 4).equals(
      Buffer.from([0x1a, 0x45, 0xdf, 0xa3])
    );
  }

  if (mimeType === "audio/ogg") {
    return buffer.subarray(0, 4).toString() === "OggS";
  }

  if (mimeType === "audio/mpeg") {
    return (
      buffer.subarray(0, 3).toString() === "ID3" ||
      (buffer.length >= 2 &&
        buffer[0] === 0xff &&
        (buffer[1] & 0xe0) === 0xe0)
    );
  }

  if (mimeType === "audio/mp4") {
    return buffer.length >= 8 && buffer.subarray(4, 8).toString() === "ftyp";
  }

  if (mimeType === "audio/wav" || mimeType === "audio/x-wav") {
    return (
      buffer.subarray(0, 4).toString() === "RIFF" &&
      buffer.subarray(8, 12).toString() === "WAVE"
    );
  }

  return false;
};

const messageAttachmentUpload = (req, res, next) => {
  upload.single("file")(req, res, (error) => {
    if (error) {
      error.status = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
      return next(error);
    }

    if (!req.file) {
      const missing = new Error("Attachment file is required.");
      missing.status = 400;
      return next(missing);
    }

    if (!hasValidSignature(req.file.buffer, req.messageMimeType)) {
      const invalid = new Error("File content does not match its type.");
      invalid.status = 400;
      return next(invalid);
    }

    const originalName = String(req.file.originalname || "attachment")
      .replace(/[\\/]/g, "_")
      .replace(/[\u0000-\u001f\u007f]/g, "")
      .trim()
      .slice(0, 255);

    // Keep duration metadata out of multipart fields so upload middleware with
    // a strict part limit still receives exactly one part: the file.
    const rawDuration = req.body?.durationMs ?? req.query?.durationMs;
    const durationMs =
      rawDuration === undefined || rawDuration === ""
        ? null
        : Number(rawDuration);

    if (
      (durationMs !== null &&
        (req.messageFileType !== "audio" ||
          !Number.isSafeInteger(durationMs) ||
          durationMs < 1 ||
          durationMs > 1800000))
    ) {
      const invalid = new Error("Audio duration is invalid.");
      invalid.status = 400;
      return next(invalid);
    }

    req.messageAttachment = {
      buffer: req.file.buffer,
      originalName: originalName || "attachment",
      mimeType: req.messageMimeType,
      type: req.messageFileType,
      sizeBytes: req.file.size,
      durationMs,
    };

    return next();
  });
};

module.exports = { messageAttachmentUpload };
