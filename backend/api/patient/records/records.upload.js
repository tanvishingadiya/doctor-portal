// -------------------------------------------------------- All Imports -------------------------------------------------------- //
const multer = require("multer");
const path = require("path");


// -------------------------------------------------------- File Upload Configuration -------------------------------------------------------- //

// Define the maximum uploaded file size.
const MAX_FILE_SIZE = 10 * 1024 * 1024;

// Define the supported file formats and extensions.
const FILE_TYPES = {

  "application/pdf": [".pdf"],

  "image/jpeg": [".jpg", ".jpeg"],

  "image/png": [".png"]

};


// -------------------------------------------------------- Common Error Response -------------------------------------------------------- //

// Return an appropriate file upload error response.
const invalid = (res, message, status = 400) => {

  return res.status(status).json({

    success: false,

    message

  });

};


// -------------------------------------------------------- Multer Configuration -------------------------------------------------------- //

// Keep uploaded files in memory until validation and encryption.
const upload = multer({

  storage: multer.memoryStorage(),

  limits: {

    fileSize: MAX_FILE_SIZE,

    files: 1,

    fields: 10,

    fieldSize: 16 * 1024,

    parts: 11

  }

});


// -------------------------------------------------------- File Signature Validation -------------------------------------------------------- //

// Validate the basic binary signature of the uploaded file.
const hasValidSignature = (buffer, mimeType) => {

  // Validate the PDF file signature.
  if (mimeType === "application/pdf") {

    return buffer
      .subarray(0, 5)
      .equals(Buffer.from("%PDF-"));

  }

  // Validate the PNG file signature.
  if (mimeType === "image/png") {

    return buffer
      .subarray(0, 8)
      .equals(
        Buffer.from("89504e470d0a1a0a", "hex")
      );

  }

  // Validate the JPEG file signature.
  if (mimeType === "image/jpeg") {

    return buffer
      .subarray(0, 3)
      .equals(
        Buffer.from("ffd8ff", "hex")
      );

  }

  return false;

};


// -------------------------------------------------------- Uploaded File Validation -------------------------------------------------------- //

// Validate the uploaded medical document.
const validateUploadedFile = (req, res, next) => {

  const file = req.file;

  // Check whether a valid file was uploaded.
  if (
    !file ||
    !Buffer.isBuffer(file.buffer) ||
    !file.buffer.length
  ) {

    return invalid(
      res,
      "File is required"
    );

  }

  // Validate the maximum file size.
  if (file.buffer.length > MAX_FILE_SIZE) {

    return invalid(
      res,
      "File size cannot exceed 10 MB",
      413
    );

  }

  // Normalize the uploaded file MIME type.
  const mime_type = String(
    file.mimetype || ""
  )
    .split(";")[0]
    .trim()
    .toLowerCase();

  // Validate the supported file format.
  if (!Object.prototype.hasOwnProperty.call(
    FILE_TYPES,
    mime_type
  )) {

    return invalid(
      res,
      "Only PDF, JPG, JPEG and PNG files are allowed",
      415
    );

  }

  // Extract the original filename safely.
  const original_filename = String(
    file.originalname || ""
  )
    .replace(/\\/g, "/")
    .split("/")
    .pop()
    .trim();

  // Validate the original filename.
  if (
    !original_filename ||
    original_filename.length > 255 ||
    /[\x00-\x1F\x7F]/.test(original_filename)
  ) {

    return invalid(
      res,
      "Invalid file name"
    );

  }

  // Extract the uploaded file extension.
  const extension = path
    .extname(original_filename)
    .toLowerCase();

  // Check whether the extension matches the MIME type.
  if (!FILE_TYPES[mime_type].includes(extension)) {

    return invalid(
      res,
      "File extension does not match file type",
      415
    );

  }

  // Check whether the file content matches its declared type.
  if (!hasValidSignature(file.buffer, mime_type)) {

    return invalid(
      res,
      "File content does not match file type",
      415
    );

  }

  // Store validated file information for the controller and service.
  req.validatedFile = {

    original_filename,

    mime_type,

    file_size: file.buffer.length,

    buffer: file.buffer

  };

  next();

};


// -------------------------------------------------------- File Upload Middleware -------------------------------------------------------- //

// Handle medical report and medical history attachment uploads.
const uploadFile = (req, res, next) => {

  // Allow uploads only in the local development environment.
  if (
    process.env.NODE_ENV === "production" ||
    process.env.RECORDS_LOCAL_UPLOAD !== "1"
  ) {

    return invalid(
      res,
      "Local file upload is disabled",
      503
    );

  }

  // Validate the multipart request format.
  if (!req.is("multipart/form-data")) {

    return invalid(
      res,
      "Use multipart/form-data for file upload",
      415
    );

  }

  // Accept a single uploaded file using the file field.
  upload.single("file")(req, res, (error) => {

    // Handle file upload errors.
    if (error) {

      if (error instanceof multer.MulterError) {

        // Handle maximum file size errors.
        if (error.code === "LIMIT_FILE_SIZE") {

          return invalid(
            res,
            "File size cannot exceed 10 MB",
            413
          );

        }

        // Reject multiple or unexpected files.
        if (
          error.code === "LIMIT_UNEXPECTED_FILE" ||
          error.code === "LIMIT_FILE_COUNT"
        ) {

          return invalid(
            res,
            "Upload a single file using the file field"
          );

        }

        return invalid(
          res,
          "Invalid file upload request"
        );

      }

      return invalid(
        res,
        "Unable to process file upload"
      );

    }

    // Validate the uploaded file before processing.
    return validateUploadedFile(req, res, next);

  });

};


// -------------------------------------------------------- All Exports -------------------------------------------------------- //

// Export file upload middleware for the Records routes.
module.exports = {

  uploadFile,

  MAX_FILE_SIZE

};