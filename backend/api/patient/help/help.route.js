// -------------------------------------------------------- All Imports -------------------------------------------------------- //

const express = require("express");

const helpController = require("./help.controller");

const {

  authenticate,

  authorizeRoles

} = require("../../../middleware/auth.middleware");

const {

  uploadAttachment,

  uploadVoice

} = require("./help.upload");

const {

  faqValidator,

  ticketValidator,

  paginationValidator,

  messageValidator,

  attachmentValidator,

  voiceValidator,

  messageIdValidator

} = require("./help.validator");


// -------------------------------------------------------- Router Configuration -------------------------------------------------------- //

const router = express.Router();


// -------------------------------------------------------- Cache Control -------------------------------------------------------- //

router.use((req, res, next) => {

  res.setHeader("Cache-Control", "no-store");

  next();

});


// -------------------------------------------------------- Authentication And Authorization -------------------------------------------------------- //

router.use(

  authenticate,

  authorizeRoles("Patient")

);


// -------------------------------------------------------- FAQ Routes -------------------------------------------------------- //

// API 1 - Get FAQ Categories
router.get(

  "/faq-categories",

  helpController.getFaqCategories

);


// API 2 - Get FAQs
router.get(

  "/faqs",

  faqValidator,

  helpController.getFaqs

);


// -------------------------------------------------------- Support Ticket Routes -------------------------------------------------------- //

// API 3 - Create Support Ticket
router.post(

  "/tickets",

  ticketValidator,

  helpController.createTicket

);


// API 4 - Get Latest Support Ticket
router.get(

  "/tickets/latest",

  helpController.getLatestTicket

);


// -------------------------------------------------------- Chat Message Routes -------------------------------------------------------- //

// API 5 - Get Chat Messages
router.get(

  "/chat/messages",

  paginationValidator,

  helpController.getMessages

);


// API 6 - Send Text Message
router.post(

  "/chat/messages",

  messageValidator,

  helpController.sendMessage

);


// -------------------------------------------------------- Chat Attachment Routes -------------------------------------------------------- //

// API 7 - Send Chat Attachment
router.post(

  "/chat/attachments",

  uploadAttachment,

  attachmentValidator,

  helpController.sendAttachment

);


// API 8 - Download Attachment And Voice Message
router.get(

  "/chat/attachments/:id/download",

  messageIdValidator,

  helpController.downloadAttachment

);


// -------------------------------------------------------- Voice Message Routes -------------------------------------------------------- //

// API 9 - Send Voice Message
router.post(

  "/chat/voice",

  uploadVoice,

  voiceValidator,

  helpController.sendVoice

);


// -------------------------------------------------------- All Exports -------------------------------------------------------- //

module.exports = router;