// -------------------------------------------------------- Validation Configuration -------------------------------------------------------- //

const TICKET_CATEGORIES = [

  "Appointment Issue",
  "Technical Issue",
  "Payment / Billing Issue",
  "Insurance Issue",
  "Records Issue",
  "Other"

];

const CONTACT_METHODS = [

  "Email",
  "SMS",
  "In-app"

];

const MAX_MESSAGE_LENGTH = 5000;

const MAX_VOICE_DURATION = 1800000;

const MAX_INTEGER = 2147483647;


// -------------------------------------------------------- Send Validation Error -------------------------------------------------------- //

const sendError = (res, message) => {

  return res.status(400).json({

    success: false,

    message

  });

};


// -------------------------------------------------------- Validate Positive Integer -------------------------------------------------------- //

const validatePositiveInteger = (value, max) => {

  if (
    typeof value !== "string" ||
    !/^\d+$/.test(value)
  ) {

    return null;

  }

  const number = Number(value);

  if (
    !Number.isSafeInteger(number) ||
    number <= 0 ||
    number > max
  ) {

    return null;

  }

  return number;

};


// -------------------------------------------------------- FAQ Filter Validator -------------------------------------------------------- //

// Validate FAQ category and search filters.
const faqValidator = (req, res, next) => {

  const { category, search } = req.query;

  let categoryValue;

  let searchValue;


  // Validate category slug.
  if (category !== undefined) {

    if (
      typeof category !== "string" ||
      category.length > 100 ||
      !/^[a-z0-9-]+$/.test(category)
    ) {

      return sendError(
        res,
        "Invalid FAQ category"
      );

    }

    categoryValue = category;

  }


  // Validate search text.
  if (search !== undefined) {

    if (
      typeof search !== "string" ||
      search.length > 200
    ) {

      return sendError(
        res,
        "Search must not exceed 200 characters"
      );

    }

    searchValue = search.trim();

  }


  req.faqFilters = {

    category: categoryValue,

    search: searchValue

  };

  return next();

};


// -------------------------------------------------------- Support Ticket Validator -------------------------------------------------------- //

// Validate support ticket details.
const ticketValidator = (req, res, next) => {

  const {

    category,

    subject,

    description,

    contact_method,

    contactMethod

  } = req.body || {};


  // Validate ticket category.
  if (!TICKET_CATEGORIES.includes(category)) {

    return sendError(
      res,
      "Invalid ticket category"
    );

  }


  // Validate ticket subject.
  if (
    typeof subject !== "string" ||
    !subject.trim() ||
    subject.trim().length > 120
  ) {

    return sendError(
      res,
      "Subject must contain between 1 and 120 characters"
    );

  }


  // Validate ticket description.
  if (
    typeof description !== "string" ||
    !description.trim() ||
    description.trim().length > 1000
  ) {

    return sendError(
      res,
      "Description must contain between 1 and 1000 characters"
    );

  }


  // Validate contact method.
  if (
    contact_method !== undefined &&
    contactMethod !== undefined &&
    contact_method !== contactMethod
  ) {

    return sendError(
      res,
      "Conflicting contact methods"
    );

  }

  const selectedContactMethod =
    contact_method ?? contactMethod;

  if (
    !CONTACT_METHODS.includes(selectedContactMethod)
  ) {

    return sendError(
      res,
      "Invalid contact method"
    );

  }


  // Prepare validated ticket data.
  req.ticketData = {

    category,

    subject: subject.trim(),

    description: description.trim(),

    contact_method: selectedContactMethod

  };

  return next();

};


// -------------------------------------------------------- Pagination Validator -------------------------------------------------------- //

// Validate chat history pagination.
const paginationValidator = (req, res, next) => {

  const page = validatePositiveInteger(

    req.query.page ?? "1",

    100000

  );

  const limit = validatePositiveInteger(

    req.query.limit ?? "20",

    100

  );

  if (page === null) {

    return sendError(
      res,
      "Invalid page number"
    );

  }

  if (limit === null) {

    return sendError(
      res,
      "Limit must be between 1 and 100"
    );

  }

  req.pagination = {

    page,

    limit

  };

  return next();

};


// -------------------------------------------------------- Text Message Validator -------------------------------------------------------- //

// Validate patient chat text messages.
const messageValidator = (req, res, next) => {

  const { message } = req.body || {};

  if (
    typeof message !== "string" ||
    !message.trim() ||
    message.trim().length > MAX_MESSAGE_LENGTH
  ) {

    return sendError(
      res,
      "Message must contain between 1 and 5000 characters"
    );

  }

  req.messageData = {

    message: message.trim()

  };

  return next();

};


// -------------------------------------------------------- Attachment Validator -------------------------------------------------------- //

// Validate attachment data after upload middleware.
const attachmentValidator = (req, res, next) => {

  if (
    !req.validatedFile ||
    !Buffer.isBuffer(req.validatedFile.buffer) ||
    req.validatedFile.buffer.length === 0
  ) {

    return sendError(
      res,
      "Attachment file is required"
    );

  }

  const { message } = req.body || {};

  let caption = null;


  // Validate optional attachment caption.
  if (message !== undefined && message !== null) {

    if (
      typeof message !== "string" ||
      message.length > MAX_MESSAGE_LENGTH
    ) {

      return sendError(
        res,
        "Message must not exceed 5000 characters"
      );

    }

    caption = message.trim() || null;

  }


  req.attachmentData = {

    message: caption

  };

  return next();

};


// -------------------------------------------------------- Voice Message Validator -------------------------------------------------------- //

// Validate voice message data after upload middleware.
const voiceValidator = (req, res, next) => {

  if (
    !req.validatedFile ||
    !Buffer.isBuffer(req.validatedFile.buffer) ||
    req.validatedFile.buffer.length === 0
  ) {

    return sendError(
      res,
      "Voice file is required"
    );

  }

  const duration = req.validatedFile.duration_ms;


  // Validate optional voice duration.
  if (
    duration !== null &&
    duration !== undefined &&
    (
      !Number.isInteger(duration) ||
      duration <= 0 ||
      duration > MAX_VOICE_DURATION
    )
  ) {

    return sendError(
      res,
      "Invalid voice duration"
    );

  }


  // Validate optional voice caption.
  const { message } = req.body || {};

  let caption = null;

  if (message !== undefined && message !== null) {

    if (
      typeof message !== "string" ||
      message.length > MAX_MESSAGE_LENGTH
    ) {

      return sendError(
        res,
        "Message must not exceed 5000 characters"
      );

    }

    caption = message.trim() || null;

  }


  req.attachmentData = {

    message: caption

  };

  return next();

};


// -------------------------------------------------------- Message ID Validator -------------------------------------------------------- //

// Validate message ID for attachment and voice downloads.
const messageIdValidator = (req, res, next) => {

  const message_id = validatePositiveInteger(

    req.params.id,

    MAX_INTEGER

  );

  if (message_id === null) {

    return sendError(
      res,
      "Invalid message ID"
    );

  }

  req.messageId = message_id;

  return next();

};


// -------------------------------------------------------- All Exports -------------------------------------------------------- //

module.exports = {

  faqValidator,

  ticketValidator,

  paginationValidator,

  messageValidator,

  attachmentValidator,

  voiceValidator,

  messageIdValidator

};