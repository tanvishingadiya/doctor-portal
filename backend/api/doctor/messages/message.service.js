const model = require("./message.model");
const { encryptText, decryptText } = require("./messageEncryption");
const { storeEncryptedFile, readEncryptedFile, deleteStoredFile } = require("./message.storage");

const httpError = (status, message) => {
  const error = new Error(message);
  error.status = status;
  return error;
};

const parseId = (value) => {
  if (
    (typeof value !== "string" && typeof value !== "number") ||
    !/^[1-9]\d*$/.test(String(value))
  ) {
    return null;
  }

  const id = Number(value);
  return Number.isSafeInteger(id) && id <= 2147483647 ? id : null;
};

const createConversation = async (userId, roleName, peerId) => {
  let targetPeerId = null;

  if (roleName === "Doctor") {
    targetPeerId = parseId(peerId);
    if (!targetPeerId) throw httpError(400, "A valid patient ID is required.");
  } else if (roleName === "Patient" && peerId != null && peerId !== "") {
    targetPeerId = parseId(peerId);
    if (!targetPeerId) throw httpError(400, "A valid doctor ID is required.");
  }

  const conversation = await model.createOrGetConversation(userId, roleName, targetPeerId);
  if (!conversation) throw httpError(404, "Assigned doctor, appointment-linked doctor, or patient was not found.");

  return {
    id: conversation.id,
    doctorId: conversation.doctor_id,
    patientId: conversation.patient_id,
    createdAt: conversation.created_at,
  };
};

const listConversations = async (userId, roleName, filters = {}) => {
  const search = String(filters.search || "").trim();

  if (search.length > 80) {
    throw httpError(400, "Search must be 80 characters or fewer.");
  }

  const rows = await model.listConversations(userId, roleName, {
    search,
    unreadOnly: filters.unreadOnly === true || filters.unreadOnly === "true",
    pinnedId: roleName === "Doctor" ? parseId(filters.pinnedId) : null,
  });

  return rows.map((row) => {
    let lastMessage = "No messages yet";

    if (row.lastMessageType === "text" && row.lastMessageCiphertext) {
      lastMessage = decryptText(
        row.lastMessageCiphertext,
        `message:${row.id}`
      );
    } else if (row.lastMessageType === "image") {
      lastMessage = "Image";
    } else if (row.lastMessageType === "audio") {
      lastMessage = "Voice message";
    } else if (row.lastMessageType === "file") {
      lastMessage = "Attachment";
    }

    return {
      id: row.id,
      peerId: row.peerId,
      peerUserId: row.peerUserId,
      name: `${row.firstName} ${row.lastName}`.trim(),
      lastMessage,
      lastMessageType: row.lastMessageType,
      lastMessageAt: row.lastMessageAt,
      unreadCount: Number(row.unreadCount || 0),
      updatedAt: row.updatedAt,
    };
  });
};

const listMessages = async (
  userId,
  roleName,
  rawConversationId,
  rawBeforeId,
  rawLimit
) => {
  const conversationId = parseId(rawConversationId);

  if (!conversationId) {
    throw httpError(400, "Invalid conversation ID.");
  }

  const beforeId = rawBeforeId ? parseId(rawBeforeId) : null;

  if (rawBeforeId && !beforeId) {
    throw httpError(400, "Invalid message cursor.");
  }

  const limit = rawLimit === undefined ? 50 : Number(rawLimit);

  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    throw httpError(400, "Limit must be between 1 and 100.");
  }

  const rows = await model.listMessages(
    userId,
    roleName,
    conversationId,
    beforeId,
    limit
  );

  if (!rows) {
    throw httpError(404, "Conversation not found.");
  }

  const messages = rows.map((row) => ({
    id: row.id,
    conversationId: row.conversation_id,
    senderUserId: row.sender_user_id,
    sender:
      row.sender_user_id === userId
        ? roleName
        : roleName === "Doctor"
          ? "Patient"
          : "Doctor",
    type: row.type,
    text:
      row.type === "text"
        ? decryptText(row.body_ciphertext, `message:${conversationId}`)
        : null,
    fileName: row.file_name_ciphertext
      ? decryptText(row.file_name_ciphertext, "file-name:" + conversationId + ":" + row.file_key)
      : null,
    mimeType: row.mime_type,
    sizeBytes: row.size_bytes,
    durationMs: row.duration_ms,
    readAt: row.read_at,
    createdAt: row.created_at,
  }));

  return {
    messages,
    nextBeforeId: rows.length === limit ? rows[0].id : null,
  };
};

const sendTextMessage = async (
  userId,
  roleName,
  rawConversationId,
  rawText
) => {
  const conversationId = parseId(rawConversationId);

  if (!conversationId) {
    throw httpError(400, "Invalid conversation ID.");
  }

  if (typeof rawText !== "string") {
    throw httpError(400, "Message text is required.");
  }

  const text = rawText.trim();

  if (!text || text.length > 4000) {
    throw httpError(400, "Message must be between 1 and 4000 characters.");
  }

  const encryptedText = encryptText(text, `message:${conversationId}`);

  const message = await model.addTextMessage(
    userId,
    roleName,
    conversationId,
    encryptedText
  );

  if (!message) {
    throw httpError(404, "Conversation not found.");
  }

  return {
    id: message.id,
    conversationId: message.conversation_id,
    senderUserId: message.sender_user_id,
    sender: roleName,
    type: message.type,
    text,
    readAt: message.read_at,
    createdAt: message.created_at,
  };
};

const uploadAttachment = async (
  userId,
  roleName,
  rawConversationId,
  attachment
) => {
  const conversationId = parseId(rawConversationId);

  if (!conversationId) {
    throw httpError(400, "Invalid conversation ID.");
  }

  if (
    !attachment ||
    !Buffer.isBuffer(attachment.buffer) ||
    !["image", "file", "audio"].includes(attachment.type)
  ) {
    throw httpError(400, "A valid attachment file is required.");
  }

  const conversation = await model.findConversationForUser(
    userId,
    roleName,
    conversationId
  );

  if (!conversation) {
    throw httpError(404, "Conversation not found.");
  }

  const fileKey = await storeEncryptedFile(
    attachment.buffer,
    conversationId
  );

  try {
    const fileNameCiphertext = encryptText(
      attachment.originalName,
      "file-name:" + conversationId + ":" + fileKey
    );

    const message = await model.addFileMessage(
      userId,
      roleName,
      conversationId,
      {
        type: attachment.type,
        fileKey,
        fileNameCiphertext,
        mimeType: attachment.mimeType,
        sizeBytes: attachment.sizeBytes,
        durationMs: attachment.durationMs,
      }
    );

    if (!message) {
      throw httpError(404, "Conversation not found.");
    }

    return {
      id: message.id,
      conversationId: message.conversation_id,
      senderUserId: message.sender_user_id,
      sender: roleName,
      type: message.type,
      fileName: attachment.originalName,
      mimeType: message.mime_type,
      sizeBytes: message.size_bytes,
      durationMs: message.duration_ms,
      fileUrl:
        "/api/" +
        roleName.toLowerCase() +
        "/messages/conversations/" +
        conversationId +
        "/messages/" +
        message.id +
        "/file",
      createdAt: message.created_at,
    };
  } catch (error) {
    try {
      await deleteStoredFile(fileKey);
    } catch (cleanupError) {
      console.error("Message attachment cleanup failed:", cleanupError.message);
    }

    throw error;
  }
};

const getAttachment = async (
  userId,
  roleName,
  rawConversationId,
  rawMessageId
) => {
  const conversationId = parseId(rawConversationId);
  const messageId = parseId(rawMessageId);

  if (!conversationId || !messageId) {
    throw httpError(400, "Invalid conversation or message ID.");
  }

  const message = await model.findFileMessageForUser(
    userId,
    roleName,
    messageId
  );

  if (!message || message.conversation_id !== conversationId) {
    throw httpError(404, "Attachment not found.");
  }

  let buffer;

  try {
    buffer = await readEncryptedFile(message.file_key, conversationId);
  } catch (error) {
    if (error.code === "ENOENT") {
      throw httpError(404, "Attachment file not found.");
    }

    throw error;
  }

  const fileName = decryptText(
    message.file_name_ciphertext,
    "file-name:" + conversationId + ":" + message.file_key
  );

  return {
    buffer,
    fileName,
    type: message.type,
    mimeType: message.mime_type,
    sizeBytes: message.size_bytes,
  };
};

const markConversationRead = async (
  userId,
  roleName,
  rawConversationId
) => {
  const conversationId = parseId(rawConversationId);

  if (!conversationId) {
    throw httpError(400, "Invalid conversation ID.");
  }

  const result = await model.markConversationRead(
    userId,
    roleName,
    conversationId
  );

  if (!result) {
    throw httpError(404, "Conversation not found.");
  }

  return result;
};

module.exports = {
  createConversation,
  listConversations,
  listMessages,
  sendTextMessage,
  uploadAttachment,
  getAttachment,
  markConversationRead,
};

