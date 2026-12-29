// -------------------------------------------------------- All Imports -------------------------------------------------------- //
const service = require("./records.service");


// -------------------------------------------------------- Common Request and Error Handler -------------------------------------------------------- //

// Handle authenticated requests and return appropriate error responses.
const handle = (fn) => async (req, res, next) => {

  try {

    // Prevent caching of private patient information.
    res.set("Cache-Control", "private, no-store");

    // Verify the authenticated user.
    if (!req.user?.id) {

      return res.status(401).json({
        success: false,
        message: "Unauthorized access"
      });

    }

    await fn(req, res);

  } catch (error) {

    // Forward the error if response headers have already been sent.
    if (res.headersSent) {

      return next(error);

    }

    const status = error.statusCode || error.status;

    const statusCode =
      Number.isInteger(status) &&
      status >= 400 &&
      status <= 599
        ? status
        : 500;

    // Log internal errors without exposing patient information.
    if (statusCode >= 500) {

      console.error("Records Error:", {
        name: error.name,
        code: error.code,
        statusCode
      });

    }

    // Return a safe error response.
    let message = error.message;

    if (statusCode >= 500) {

      message = statusCode === 503
        ? "Records service is temporarily unavailable"
        : "Failed to process records request";

    }

    return res.status(statusCode).json({

      success: false,

      message

    });

  }

};


// -------------------------------------------------------- Common JSON Response -------------------------------------------------------- //

// Return a common success response for Records APIs.
const json = (
  res,
  data,
  message,
  status = 200
) => {

  return res.status(status).json({

    success: true,

    message,

    data

  });

};


// -------------------------------------------------------- Pagination Response -------------------------------------------------------- //

// Return records with pagination information.
const paginatedResponse = (
  res,
  result,
  message
) => {

  return res.status(200).json({

    success: true,

    message,

    ...(result.category
      ? { category: result.category }
      : {}),

    total: result.total,

    pagination: {

      page: result.page,

      limit: result.limit,

      totalPages: result.totalPages

    },

    data: result.records

  });

};


// -------------------------------------------------------- Records Dashboard Summary -------------------------------------------------------- //

// Get the authenticated patient's records dashboard summary.
const summary = handle(async (req, res) => {

  const data = await service.getSummary(
    req.user.id
  );

  return json(

    res,

    data,

    "Records summary fetched successfully"

  );

});


// -------------------------------------------------------- Records List -------------------------------------------------------- //

// Get the patient's records with pagination.
const list = (kind, message) => {

  return handle(async (req, res) => {

    const result = await service.getList(

      req.user.id,

      kind,

      req.pagination

    );

    return paginatedResponse(

      res,

      result,

      message

    );

  });

};


// -------------------------------------------------------- Single Record Details -------------------------------------------------------- //

// Get the details of a record belonging to the patient.
const detail = (kind, message) => {

  return handle(async (req, res) => {

    const data = await service.getDetail(

      req.user.id,

      kind,

      req.recordId

    );

    return json(

      res,

      data,

      message

    );

  });

};


// -------------------------------------------------------- Lab Order Tracking -------------------------------------------------------- //

// Get the tracking progress of a patient's lab order.
const tracking = handle(async (req, res) => {

  const data = await service.getTracking(

    req.user.id,

    req.recordId

  );

  return json(

    res,

    data,

    "Lab order tracking fetched successfully"

  );

});


// -------------------------------------------------------- Lab Order Rescheduling -------------------------------------------------------- //

// Reschedule an eligible lab order.
const reschedule = handle(async (req, res) => {

  const data = await service.rescheduleLabOrder(

    req.user.id,

    req.recordId,

    req.rescheduleData

  );

  return json(

    res,

    data,

    "Lab schedule updated locally. Lab confirmation pending."

  );

});


// -------------------------------------------------------- Medical History -------------------------------------------------------- //

// Get the patient's medical history using the selected category.
const medicalHistory = handle(async (req, res) => {

  const result = await service.getMedicalHistory(

    req.user.id,

    {

      ...req.pagination,

      category: req.historyCategory

    }

  );

  return paginatedResponse(

    res,

    result,

    "Medical history fetched successfully"

  );

});


// -------------------------------------------------------- Upload Medical Report -------------------------------------------------------- //

// Upload a medical report using encrypted local storage.
const uploadReport = handle(async (req, res) => {

  const data = await service.addReport(

    req.user.id,

    req.reportData,

    req.validatedFile.buffer

  );

  return json(

    res,

    data,

    "Medical report uploaded successfully",

    201

  );

});


// -------------------------------------------------------- Delete Medical Report -------------------------------------------------------- //

// Soft delete a medical report while preserving its encrypted file.
const deleteReport = handle(async (req, res) => {

  const data = await service.deleteReport(

    req.user.id,

    req.recordId

  );

  return json(

    res,

    data,

    "Medical report deleted successfully"

  );

});


// -------------------------------------------------------- Upload Medical History Attachment -------------------------------------------------------- //

// Upload a medical history attachment using encrypted local storage.
const uploadAttachment = handle(async (req, res) => {

  const data = await service.addAttachment(

    req.user.id,

    req.attachmentData,

    req.validatedFile.buffer

  );

  return json(

    res,

    data,

    "Medical history attachment uploaded successfully",

    201

  );

});


// -------------------------------------------------------- Delete Medical History Attachment -------------------------------------------------------- //

// Soft delete a medical history attachment.
const deleteAttachment = handle(async (req, res) => {

  const data = await service.deleteAttachment(

    req.user.id,

    req.recordId

  );

  return json(

    res,

    data,

    "Medical history attachment deleted successfully"

  );

});


// -------------------------------------------------------- Supported Document Types -------------------------------------------------------- //

// Define the file extensions for supported document formats.
const extensions = {

  "application/pdf": "pdf",

  "image/jpeg": "jpg",

  "image/png": "png"

};


// -------------------------------------------------------- Safe Document Filename -------------------------------------------------------- //

// Generate a safe filename for document preview and download.
const safeFilename = (
  filename,
  kind,
  id,
  extension
) => {

  // Remove directory paths and unsupported filename characters.
  const cleaned = String(filename || "")

    .replace(/\\/g, "/")

    .split("/")

    .pop()

    .replace(/\.[^.]+$/, "")

    .replace(/[^a-zA-Z0-9._-]/g, "_")

    .replace(/^\.+/, "")

    .slice(0, 180);

  // Use a default filename when the original name is unavailable.
  const name = cleaned || `${kind}-${id}`;

  return `${name}.${extension}`;

};


// -------------------------------------------------------- File Preview and Download -------------------------------------------------------- //

// Return the decrypted medical document to the authorized patient.
const file = (kind, inline = false) => {

  return handle(async (req, res) => {

    const id = req.recordId;

    // Retrieve and decrypt the requested medical document.
    const document = await service.getFile(

      req.user.id,

      kind,

      id

    );

    // Verify whether the document contains valid binary data.
    if (
      !document ||
      !Buffer.isBuffer(document.file_data) ||
      !document.file_data.length
    ) {

      return res.status(500).json({

        success: false,

        message: "Unable to retrieve document"

      });

    }

    // Validate the supported document MIME type.
    if (!Object.prototype.hasOwnProperty.call(
      extensions,
      document.mime_type
    )) {

      return res.status(415).json({

        success: false,

        message: "Unsupported document type"

      });

    }

    const extension = extensions[
      document.mime_type
    ];

    // Generate a safe document filename.
    const filename = safeFilename(

      document.original_filename,

      kind,

      id,

      extension

    );

    // Determine whether the document should be previewed or downloaded.
    const disposition = inline
      ? "inline"
      : "attachment";

    // Set secure document response headers.
    res.set({

      "Content-Type":
        document.mime_type,

      "Content-Disposition":
        `${disposition}; filename="${filename}"`,

      "Content-Length":
        String(document.file_data.length),

      "Cache-Control":
        "private, no-store",

      "X-Content-Type-Options":
        "nosniff",

      "Content-Security-Policy":
        "sandbox; default-src 'none'"

    });

    // Return the decrypted binary file without exposing the storage path.
    return res.status(200).send(
      document.file_data
    );

  });

};


// -------------------------------------------------------- All Exports -------------------------------------------------------- //

// Export Records controller functions for use in the route layer.
module.exports = {

  summary,

  list,

  detail,

  tracking,

  reschedule,

  medicalHistory,

  uploadReport,

  deleteReport,

  uploadAttachment,

  deleteAttachment,

  file

};