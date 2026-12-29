// -------------------------------------------------------- All Imports -------------------------------------------------------- //

const helpService = require("./help.service");


// -------------------------------------------------------- Success Response -------------------------------------------------------- //

const sendSuccess = (
  res,
  message,
  data,
  statusCode = 200
) => {

  return res.status(statusCode).json({

    success: true,

    message,

    data

  });

};


// -------------------------------------------------------- Error Response -------------------------------------------------------- //

const sendError = (res, error) => {

  const statusCode = error.statusCode;

  if (
    Number.isInteger(statusCode) &&
    statusCode >= 400 &&
    statusCode <= 499
  ) {

    return res.status(statusCode).json({

      success: false,

      message: error.message

    });

  }

  console.error("Help Controller Error", {

    name: error.name,

    code: error.code || "UNKNOWN",

    statusCode: statusCode || 500

  });

  return res.status(
    statusCode === 503 ? 503 : 500
  ).json({

    success: false,

    message: statusCode === 503
      ? "Help service is currently unavailable"
      : "Internal server error"

  });

};


// -------------------------------------------------------- Controller Handler -------------------------------------------------------- //

// Handle controller requests and errors.
const handle = (handler) => {

  return async (req, res, next) => {

    res.setHeader(
      "Cache-Control",
      "no-store"
    );

    try {

      return await handler(req, res);

    } catch (error) {

      if (res.headersSent) {

        return next(error);

      }

      return sendError(res, error);

    }

  };

};


// -------------------------------------------------------- Get FAQ Categories -------------------------------------------------------- //

const getFaqCategories = handle(async (req, res) => {

  const categories = await helpService.getFaqCategories();

  return sendSuccess(

    res,

    "FAQ categories fetched successfully",

    categories

  );

});


// -------------------------------------------------------- Get FAQs -------------------------------------------------------- //

const getFaqs = handle(async (req, res) => {

  const faqs = await helpService.getFaqs(
    req.faqFilters
  );

  return sendSuccess(

    res,

    "FAQs fetched successfully",

    faqs

  );

});


// -------------------------------------------------------- Create Support Ticket -------------------------------------------------------- //

const createTicket = handle(async (req, res) => {

  const ticket = await helpService.createTicket(

    req.user.id,

    req.ticketData

  );

  return sendSuccess(

    res,

    "Support ticket created successfully",

    ticket,

    201

  );

});


// -------------------------------------------------------- Get Latest Support Ticket -------------------------------------------------------- //

const getLatestTicket = handle(async (req, res) => {

  const ticket = await helpService.getLatestTicket(
    req.user.id
  );

  return sendSuccess(

    res,

    ticket
      ? "Latest support ticket fetched successfully"
      : "No support ticket found",

    ticket

  );

});


// -------------------------------------------------------- Get Chat Messages -------------------------------------------------------- //

const getMessages = handle(async (req, res) => {

  const result = await helpService.getMessages(

    req.user.id,

    req.pagination

  );

  return res.status(200).json({

    success: true,

    message: "Chat messages fetched successfully",

    total: result.total,

    pagination: {

      page: result.page,

      limit: result.limit,

      totalPages: result.totalPages

    },

    data: result.messages

  });

});


// -------------------------------------------------------- Send Text Message -------------------------------------------------------- //

const sendMessage = handle(async (req, res) => {

  const message = await helpService.sendMessage(

    req.user.id,

    req.messageData

  );

  return sendSuccess(

    res,

    "Message sent successfully",

    message,

    201

  );

});


// -------------------------------------------------------- Send Chat Attachment -------------------------------------------------------- //

const sendAttachment = handle(async (req, res) => {

  const attachment = await helpService.sendAttachment(

    req.user.id,

    req.attachmentData,

    req.validatedFile

  );

  return sendSuccess(

    res,

    "Attachment sent successfully",

    attachment,

    201

  );

});


// -------------------------------------------------------- Send Voice Message -------------------------------------------------------- //

const sendVoice = handle(async (req, res) => {

  const voice = await helpService.sendVoice(

    req.user.id,

    req.attachmentData,

    req.validatedFile

  );

  return sendSuccess(

    res,

    "Voice message sent successfully",

    voice,

    201

  );

});


// -------------------------------------------------------- Prepare Safe Download File Name -------------------------------------------------------- //

const getSafeFileName = (originalFilename) => {

  const fileName = String(
    originalFilename || "attachment"
  )
    .replace(/[\x00-\x1F\x7F]/g, "_")
    .replace(/[\\/]/g, "_")
    .trim();

  return fileName || "attachment";

};


// -------------------------------------------------------- Download Attachment And Voice Message -------------------------------------------------------- //

const downloadAttachment = handle(async (req, res) => {

  const attachment = await helpService.downloadAttachment(

    req.user.id,

    req.messageId

  );


  // Validate decrypted file data.
  if (
    !Buffer.isBuffer(attachment.file_data) ||
    attachment.file_data.length !== Number(
      attachment.file_size
    )
  ) {

    throw new Error(
      "Invalid attachment response"
    );

  }


  // Prepare a safe download file name.
  const fileName = getSafeFileName(
    attachment.original_filename
  );


  // Set download response headers.
  res.attachment(fileName);

  res.setHeader(

    "Content-Type",

    attachment.mime_type

  );

  res.setHeader(

    "Content-Length",

    attachment.file_data.length

  );

  res.setHeader(

    "Cache-Control",

    "no-store"

  );

  res.setHeader(

    "X-Content-Type-Options",

    "nosniff"

  );

  res.setHeader(

    "Content-Security-Policy",

    "sandbox"

  );


  // Return the decrypted file.
  return res.status(200).send(
    attachment.file_data
  );

});


// -------------------------------------------------------- All Exports -------------------------------------------------------- //

module.exports = {

  getFaqCategories,

  getFaqs,

  createTicket,

  getLatestTicket,

  getMessages,

  sendMessage,

  sendAttachment,

  downloadAttachment,

  sendVoice

};