const service = require("./message.service");

const asyncHandler = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);

const createConversation = asyncHandler(async (req, res) => {
  const data = await service.createConversation(
    req.user.id,
    req.user.roleName,
    req.body?.peerId
  );

  return res.status(201).json({ success: true, data });
});

const listConversations = asyncHandler(async (req, res) => {
  const data = await service.listConversations(
    req.user.id,
    req.user.roleName,
    req.query
  );

  return res.status(200).json({ success: true, data });
});

const listMessages = asyncHandler(async (req, res) => {
  const data = await service.listMessages(
    req.user.id,
    req.user.roleName,
    req.params.conversationId,
    req.query.beforeId,
    req.query.limit
  );

  return res.status(200).json({ success: true, data });
});

const markConversationRead = asyncHandler(async (req, res) => {
  const data = await service.markConversationRead(
    req.user.id,
    req.user.roleName,
    req.params.conversationId
  );

  return res.status(200).json({ success: true, data });
});

const uploadAttachment = asyncHandler(async (req, res) => {
  const message = await service.uploadAttachment(
    req.user.id,
    req.user.roleName,
    req.params.conversationId,
    req.messageAttachment
  );

  const io = req.app.get("io");
  if (io) {
    io.to("conversation:" + message.conversationId).emit("message:new", message);
  }

  return res.status(201).json({
    success: true,
    message: "Attachment sent.",
    data: message,
  });
});

const downloadAttachment = asyncHandler(async (req, res) => {
  const file = await service.getAttachment(
    req.user.id,
    req.user.roleName,
    req.params.conversationId,
    req.params.messageId
  );

  const asciiName = file.fileName
    .replace(/[^\x20-\x7e]/g, "_")
    .replace(/["\\]/g, "_")
    .slice(0, 180);

  const encodedName = encodeURIComponent(file.fileName).replace(
    /['()*]/g,
    (character) =>
      "%" + character.charCodeAt(0).toString(16).toUpperCase()
  );

  const disposition =
    file.type === "image" || file.type === "audio" ? "inline" : "attachment";

  res.type(file.mimeType);
  res.setHeader(
    "Content-Disposition",
    disposition +
      '; filename="' +
      asciiName +
      '"; filename*=UTF-8\'\'' +
      encodedName
  );
  res.setHeader("Content-Length", String(file.buffer.length));

  return res.status(200).send(file.buffer);
});

module.exports = {
  createConversation,
  listConversations,
  listMessages,
  markConversationRead,
  uploadAttachment,
  downloadAttachment,
};
