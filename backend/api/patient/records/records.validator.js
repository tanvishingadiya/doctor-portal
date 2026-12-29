// -------------------------------------------------------- Allowed Values -------------------------------------------------------- //

// Define the supported medical history categories.
const categories = [
  "conditions",
  "medications",
  "allergies",
  "immunizations",
  "procedures",
  "attachments"
];

// Define the supported medical report types.
const reportTypes = [
  "Lab Report",
  "Prescription",
  "X-Ray",
  "MRI",
  "Other"
];

// Define the supported record types.
const recordTypes = [
  "General Record",
  "Upcoming Appointment"
];


// -------------------------------------------------------- Common Validation Error -------------------------------------------------------- //

// Return a common validation error response.
const invalid = (res, message, status = 400) => {

  return res.status(status).json({
    success: false,
    message
  });

};


// -------------------------------------------------------- Common Text Validation -------------------------------------------------------- //

// Validate the provided text and its maximum length.
const validText = (
  value,
  maxLength,
  required = false
) => {

  // Allow missing values only for optional fields.
  if (value === undefined || value === null) {

    return !required;

  }

  // Check whether the provided value is a string.
  if (typeof value !== "string") {

    return false;

  }

  const text = value.trim();

  // Check whether the required field contains text.
  if (required && !text.length) {

    return false;

  }

  // Validate the maximum length and reject null characters.
  return (
    text.length <= maxLength &&
    !text.includes("\0")
  );

};


// -------------------------------------------------------- Date Validation -------------------------------------------------------- //

// Validate a date using the YYYY-MM-DD format.
const validDate = (value) => {

  // Check whether the provided date format is valid.
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
    value.startsWith("0000")
  ) {

    return false;

  }

  const date = new Date(`${value}T00:00:00Z`);

  // Reject invalid calendar dates.
  return (
    Number.isFinite(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );

};


// -------------------------------------------------------- Record ID Validation -------------------------------------------------------- //

// Validate the requested record identifier.
const idValidator = (req, res, next) => {

  const value = req.params.id;

  const id = Number(value);

  // Allow only valid positive integer identifiers.
  if (
    typeof value !== "string" ||
    !/^[1-9]\d*$/.test(value) ||
    !Number.isSafeInteger(id) ||
    id > 2147483647
  ) {

    return invalid(
      res,
      "Invalid record ID"
    );

  }

  // Store the validated record identifier.
  req.recordId = id;

  next();

};


// -------------------------------------------------------- Pagination Validation -------------------------------------------------------- //

// Validate pagination parameters for records lists.
const paginationValidator = (req, res, next) => {

  const pageValue = req.query.page ?? "1";

  const limitValue = req.query.limit ?? "10";

  const page = Number(pageValue);

  const limit = Number(limitValue);

  // Validate the requested page number.
  if (
    typeof pageValue !== "string" ||
    !/^[1-9]\d*$/.test(pageValue) ||
    !Number.isSafeInteger(page) ||
    page > 100000
  ) {

    return invalid(
      res,
      "Page must be between 1 and 100000"
    );

  }

  // Validate the number of records per page.
  if (
    typeof limitValue !== "string" ||
    !/^[1-9]\d*$/.test(limitValue) ||
    !Number.isSafeInteger(limit) ||
    limit > 100
  ) {

    return invalid(
      res,
      "Limit must be between 1 and 100"
    );

  }

  // Store validated pagination values.
  req.pagination = {
    page,
    limit
  };

  next();

};


// -------------------------------------------------------- Medical History Category Validation -------------------------------------------------------- //

// Validate the selected medical history category.
const categoryValidator = (req, res, next) => {

  const category =
    req.query.category ?? "conditions";

  // Check whether the selected category is supported.
  if (
    typeof category !== "string" ||
    !categories.includes(category)
  ) {

    return invalid(
      res,
      "Invalid medical history category"
    );

  }

  // Store the validated medical history category.
  req.historyCategory = category;

  next();

};


// -------------------------------------------------------- Lab Order Reschedule Validation -------------------------------------------------------- //

// Validate the sample collection rescheduling details.
const rescheduleValidator = (req, res, next) => {

  const {
    sample_scheduled_at,
    reschedule_reason
  } = req.body || {};

  // Define the ISO timestamp format with timezone information.
  const timestampPattern =
    /^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d{1,3})?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/;

  // Validate the sample collection date and time.
  if (
    typeof sample_scheduled_at !== "string" ||
    !timestampPattern.test(sample_scheduled_at) ||
    !validDate(sample_scheduled_at.slice(0, 10))
  ) {

    return invalid(
      res,
      "Valid sample collection date and time is required"
    );

  }

  const scheduledAt = new Date(
    sample_scheduled_at
  );

  // Ensure that the new sample collection date is in the future.
  if (
    !Number.isFinite(scheduledAt.getTime()) ||
    scheduledAt.getTime() <= Date.now()
  ) {

    return invalid(
      res,
      "Sample collection date must be in the future"
    );

  }

  // Validate the optional rescheduling reason.
  if (!validText(reschedule_reason, 1000)) {

    return invalid(
      res,
      "Reschedule reason cannot exceed 1000 characters"
    );

  }

  // Store validated rescheduling details.
  req.rescheduleData = {

    sample_scheduled_at:
      scheduledAt.toISOString(),

    reschedule_reason:
      reschedule_reason?.trim() || null

  };

  next();

};


// -------------------------------------------------------- Medical Report Upload Validation -------------------------------------------------------- //

// Validate the medical report form details.
const reportUploadValidator = (req, res, next) => {

  // Ensure that file validation has already been completed.
  if (
    !req.validatedFile ||
    !Buffer.isBuffer(req.validatedFile.buffer) ||
    !req.validatedFile.buffer.length
  ) {

    return invalid(
      res,
      "Validated file is required"
    );

  }

  const {

    title,

    report_type,

    report_date,

    record_type = "General Record",

    provider,

    notes

  } = req.body || {};

  // Validate the optional report title.
  if (!validText(title, 200)) {

    return invalid(
      res,
      "Report title cannot exceed 200 characters"
    );

  }

  // Validate the selected medical report type.
  if (!reportTypes.includes(report_type)) {

    return invalid(
      res,
      "Invalid report type"
    );

  }

  // Validate the selected record type.
  if (!recordTypes.includes(record_type)) {

    return invalid(
      res,
      "Invalid record type"
    );

  }

  // Validate the optional report date.
  if (
    report_date !== undefined &&
    report_date !== null &&
    report_date !== "" &&
    !validDate(report_date)
  ) {

    return invalid(
      res,
      "Report date must be a valid YYYY-MM-DD date"
    );

  }

  // Validate the optional provider information.
  if (!validText(provider, 200)) {

    return invalid(
      res,
      "Provider cannot exceed 200 characters"
    );

  }

  // Validate the optional medical report notes.
  if (!validText(notes, 5000)) {

    return invalid(
      res,
      "Notes cannot exceed 5000 characters"
    );

  }

  // Generate a report title from the filename when required.
  const filenameTitle =
    req.validatedFile.original_filename
      .replace(/\.[^.]+$/, "")
      .trim()
      .slice(0, 200);

  // Store validated medical report details.
  req.reportData = {

    title:
      title?.trim() ||
      filenameTitle ||
      "Medical Report",

    report_type,

    report_date:
      report_date || null,

    record_type,

    provider:
      provider?.trim() || null,

    notes:
      notes?.trim() || null,

    original_filename:
      req.validatedFile.original_filename,

    mime_type:
      req.validatedFile.mime_type

  };

  next();

};


// -------------------------------------------------------- Medical History Attachment Validation -------------------------------------------------------- //

// Validate the medical history attachment form details.
const attachmentUploadValidator = (
  req,
  res,
  next
) => {

  // Ensure that file validation has already been completed.
  if (
    !req.validatedFile ||
    !Buffer.isBuffer(req.validatedFile.buffer) ||
    !req.validatedFile.buffer.length
  ) {

    return invalid(
      res,
      "Validated file is required"
    );

  }

  const {
    title,
    description
  } = req.body || {};

  // Validate the optional attachment title.
  if (!validText(title, 200)) {

    return invalid(
      res,
      "Attachment title cannot exceed 200 characters"
    );

  }

  // Validate the optional attachment description.
  if (!validText(description, 5000)) {

    return invalid(
      res,
      "Description cannot exceed 5000 characters"
    );

  }

  // Generate an attachment title from the filename when required.
  const filenameTitle =
    req.validatedFile.original_filename
      .replace(/\.[^.]+$/, "")
      .trim()
      .slice(0, 200);

  // Store validated medical history attachment details.
  req.attachmentData = {

    title:
      title?.trim() ||
      filenameTitle ||
      "Medical Attachment",

    description:
      description?.trim() || null,

    original_filename:
      req.validatedFile.original_filename,

    mime_type:
      req.validatedFile.mime_type

  };

  next();

};


// -------------------------------------------------------- All Exports -------------------------------------------------------- //

// Export Records validators for use in the route layer.
module.exports = {

  idValidator,

  paginationValidator,

  categoryValidator,

  rescheduleValidator,

  reportUploadValidator,

  attachmentUploadValidator

};