// -------------------------------------------------------- All Imports -------------------------------------------------------- //

const helpModel = require("./help.model");

const {
  encryptText,
  decryptText
} = require("./help.encryption");

const {
  storeEncryptedFile,
  readEncryptedFile,
  deleteStoredFile
} = require("./help.storage");


// -------------------------------------------------------- Service Configuration -------------------------------------------------------- //

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const ATTACHMENT_TYPES = [

  "application/pdf",
  "image/jpeg",
  "image/png"

];

const VOICE_TYPES = [

  "audio/webm",
  "audio/ogg",
  "audio/wav",
  "audio/mp4"

];


// -------------------------------------------------------- Create Service Error -------------------------------------------------------- //

const createError = (message, statusCode) => {

  const error = new Error(message);

  error.statusCode = statusCode;

  return error;

};


// -------------------------------------------------------- Get Patient Profile -------------------------------------------------------- //

const getPatient = async (user_id) => {

  const patient = await helpModel.findPatientByUserId(
    user_id
  );

  if (!patient) {

    throw createError(
      "Patient profile not found",
      403
    );

  }

  return patient;

};


// -------------------------------------------------------- Ticket Encryption Context -------------------------------------------------------- //

const getTicketContext = (
  patient_id,
  field
) => {

  return `help:ticket:${patient_id}:${field}`;

};


// -------------------------------------------------------- Message Encryption Context -------------------------------------------------------- //

const getMessageContext = (
  patient_id,
  sender_user_id,
  sender_role,
  message_type
) => {

  return `help:message:${patient_id}:${sender_user_id}:${sender_role}:${message_type}`;

};


// -------------------------------------------------------- Encrypt Ticket Data -------------------------------------------------------- //

const encryptTicketData = (
  patient_id,
  data
) => {

  return {

    category: data.category,

    subject: encryptText(

      data.subject,

      getTicketContext(
        patient_id,
        "subject"
      )

    ),

    description: encryptText(

      data.description,

      getTicketContext(
        patient_id,
        "description"
      )

    ),

    contact_method: data.contact_method

  };

};


// -------------------------------------------------------- Decrypt Ticket Data -------------------------------------------------------- //

const decryptTicketData = (ticket) => {

  if (!ticket) {

    return null;

  }

  return {

    ...ticket,

    subject: decryptText(

      ticket.subject,

      getTicketContext(
        ticket.patient_id,
        "subject"
      )

    ),

    description: decryptText(

      ticket.description,

      getTicketContext(
        ticket.patient_id,
        "description"
      )

    )

  };

};


// -------------------------------------------------------- Sanitize And Decrypt Message -------------------------------------------------------- //

const sanitizeMessage = (record) => {

  if (!record) {

    return null;

  }

  const {

    file_key,
    file_data,
    is_deleted,
    deleted_at,
    deleted_by,
    retention_until,
    retention_hold,

    ...message

  } = record;


  // Decrypt message text or caption.
  if (message.message !== null &&
      message.message !== undefined) {

    message.message = decryptText(

      message.message,

      getMessageContext(

        message.patient_id,

        message.sender_user_id,

        message.sender_role,

        message.message_type

      )

    );

  }

  return message;

};


// -------------------------------------------------------- FAQ Categories -------------------------------------------------------- //

const getFaqCategories = async () => {

  return helpModel.getFaqCategories();

};


// -------------------------------------------------------- FAQ Questions And Answers -------------------------------------------------------- //

const getFaqs = async (filters = {}) => {

  return helpModel.getFaqs(filters);

};


// -------------------------------------------------------- Raise Support Ticket -------------------------------------------------------- //

const createTicket = async (
  user_id,
  data
) => {

  const patient = await getPatient(user_id);

  if (
    typeof data.subject !== "string" ||
    !data.subject.trim() ||
    data.subject.trim().length > 120
  ) {

    throw createError(
      "Invalid ticket subject",
      400
    );

  }

  if (
    typeof data.description !== "string" ||
    !data.description.trim() ||
    data.description.trim().length > 1000
  ) {

    throw createError(
      "Invalid ticket description",
      400
    );

  }


  // Encrypt sensitive ticket content.
  const encryptedData = encryptTicketData(

    patient.patient_id,

    {

      category: data.category,

      subject: data.subject.trim(),

      description: data.description.trim(),

      contact_method: data.contact_method

    }

  );


  // Store encrypted ticket content.
  const ticket = await helpModel.createTicket(

    patient.patient_id,

    encryptedData

  );


  // Return decrypted ticket content.
  return decryptTicketData(ticket);

};


// -------------------------------------------------------- Latest Support Ticket -------------------------------------------------------- //

const getLatestTicket = async (user_id) => {

  const patient = await getPatient(user_id);

  const ticket = await helpModel.getLatestTicket(
    patient.patient_id
  );

  return decryptTicketData(ticket);

};


// -------------------------------------------------------- Chat Message History -------------------------------------------------------- //

const getMessages = async (
  user_id,
  pagination = {}
) => {

  const patient = await getPatient(user_id);

  const result = await helpModel.getMessages(

    patient.patient_id,

    pagination

  );

  return {

    ...result,

    messages: result.messages.map(
      sanitizeMessage
    )

  };

};


// -------------------------------------------------------- Send Text Message -------------------------------------------------------- //

const sendMessage = async (
  user_id,
  data
) => {

  const patient = await getPatient(user_id);

  if (
    typeof data.message !== "string" ||
    !data.message.trim() ||
    data.message.trim().length > 5000
  ) {

    throw createError(
      "Message must contain between 1 and 5000 characters",
      400
    );

  }


  // Encrypt the chat message.
  const encryptedMessage = encryptText(

    data.message.trim(),

    getMessageContext(

      patient.patient_id,

      user_id,

      "Patient",

      "Text"

    )

  );


  // Store the encrypted message.
  const record = await helpModel.createMessage(

    patient.patient_id,

    user_id,

    encryptedMessage

  );


  // Return the decrypted message.
  return sanitizeMessage(record);

};


// -------------------------------------------------------- Verify Local Upload Environment -------------------------------------------------------- //

const verifyLocalUpload = async () => {

  if (
    process.env.NODE_ENV === "production" ||
    process.env.HELP_LOCAL_UPLOAD !== "1"
  ) {

    throw createError(
      "Help file uploads are currently unavailable",
      503
    );

  }

  const isLocal = await helpModel.isLocalTestDatabase();

  if (!isLocal) {

    throw createError(
      "Help file uploads require a local test database",
      503
    );

  }

};


// -------------------------------------------------------- Get Storage Category -------------------------------------------------------- //

const getStorageCategory = (messageType) => {

  if (messageType === "Attachment") {

    return "attachments";

  }

  if (messageType === "Voice") {

    return "voice";

  }

  throw createError(
    "Invalid file message type",
    400
  );

};


// -------------------------------------------------------- Validate Uploaded File -------------------------------------------------------- //

const validateFile = (
  file,
  messageType
) => {

  if (
    !file ||
    !Buffer.isBuffer(file.buffer) ||
    file.buffer.length === 0 ||
    file.buffer.length !== file.file_size
  ) {

    throw createError(
      "A valid file is required",
      400
    );

  }

  if (file.file_size > MAX_FILE_SIZE) {

    throw createError(
      "File size must not exceed 10 MB",
      413
    );

  }

  const allowedTypes = messageType === "Voice"
    ? VOICE_TYPES
    : ATTACHMENT_TYPES;

  if (!allowedTypes.includes(file.mime_type)) {

    throw createError(
      "Unsupported file type",
      415
    );

  }

  if (
    typeof file.original_filename !== "string" ||
    !file.original_filename.trim() ||
    file.original_filename.length > 255
  ) {

    throw createError(
      "Invalid file name",
      400
    );

  }

  if (
    messageType === "Voice" &&
    file.duration_ms != null &&
    (
      !Number.isInteger(file.duration_ms) ||
      file.duration_ms <= 0 ||
      file.duration_ms > 1800000
    )
  ) {

    throw createError(
      "Invalid voice duration",
      400
    );

  }

};


// -------------------------------------------------------- Check Database Insert Failure -------------------------------------------------------- //

const isDefiniteInsertFailure = (error) => {

  const code = String(error.code || "");

  return (

    code.startsWith("22") ||

    code.startsWith("23") ||

    code.startsWith("42")

  );

};


// -------------------------------------------------------- Send Chat Attachment -------------------------------------------------------- //

const sendAttachment = async (
  user_id,
  data,
  file,
  messageType = "Attachment"
) => {

  const patient = await getPatient(user_id);

  await verifyLocalUpload();

  const category = getStorageCategory(messageType);

  validateFile(file, messageType);


  // Validate optional caption.
  let encryptedMessage = null;

  if (data?.message != null) {

    if (
      typeof data.message !== "string" ||
      data.message.length > 5000
    ) {

      throw createError(
        "Message must not exceed 5000 characters",
        400
      );

    }

    const caption = data.message.trim();

    if (caption) {

      // Encrypt attachment or voice caption.
      encryptedMessage = encryptText(

        caption,

        getMessageContext(

          patient.patient_id,

          user_id,

          "Patient",

          messageType

        )

      );

    }

  }


  // Encrypt and store the uploaded file.
  const fileKey = await storeEncryptedFile(

    file.buffer,

    category,

    patient.patient_id

  );


  // Store encrypted caption and file reference.
  let record;

  try {

    record = await helpModel.createAttachment(

      patient.patient_id,

      user_id,

      {

        message: encryptedMessage,

        original_filename: file.original_filename,

        mime_type: file.mime_type,

        file_size: file.file_size,

        file_key: fileKey,

        duration_ms: messageType === "Voice"
          ? file.duration_ms ?? null
          : null

      },

      messageType

    );

  } catch (error) {

    // Remove file only when the insert definitely failed.
    if (isDefiniteInsertFailure(error)) {

      try {

        await deleteStoredFile(

          fileKey,

          category

        );

      } catch (cleanupError) {

        console.error(

          "Help file cleanup failed",

          cleanupError.code || "UNKNOWN"

        );

      }

    }

    throw error;

  }

  return sanitizeMessage(record);

};


// -------------------------------------------------------- Send Voice Message -------------------------------------------------------- //

const sendVoice = async (
  user_id,
  data,
  file
) => {

  return sendAttachment(

    user_id,

    data,

    file,

    "Voice"

  );

};


// -------------------------------------------------------- Download Attachment And Voice Message -------------------------------------------------------- //

const downloadAttachment = async (
  user_id,
  message_id
) => {

  const patient = await getPatient(user_id);


  // Verify message ownership and active status.
  const attachment = await helpModel.getAttachment(

    patient.patient_id,

    message_id

  );

  if (!attachment) {

    throw createError(
      "Attachment not found",
      404
    );

  }


  // Verify stored file category.
  const category = getStorageCategory(
    attachment.message_type
  );

  const allowedTypes = attachment.message_type === "Voice"
    ? VOICE_TYPES
    : ATTACHMENT_TYPES;

  if (!allowedTypes.includes(attachment.mime_type)) {

    throw createError(
      "Invalid stored attachment type",
      500
    );

  }


  // Read and decrypt the stored file.
  let buffer;

  try {

    buffer = await readEncryptedFile(

      attachment.file_key,

      category,

      patient.patient_id

    );

  } catch (error) {

    console.error(

      "Help attachment retrieval failed",

      error.code || "DECRYPTION_ERROR"

    );

    throw createError(
      "Unable to retrieve attachment",
      500
    );

  }


  // Verify decrypted file size.
  if (buffer.length !== Number(attachment.file_size)) {

    throw createError(
      "Attachment integrity verification failed",
      500
    );

  }


  // Return decrypted file data.
  return {

    message_id: attachment.message_id,

    message_type: attachment.message_type,

    original_filename: attachment.original_filename,

    mime_type: attachment.mime_type,

    file_size: attachment.file_size,

    duration_ms: attachment.duration_ms,

    file_data: buffer

  };

};


// -------------------------------------------------------- Mark Message As Delivered -------------------------------------------------------- //

const markMessageDelivered = async (
  user_id,
  message_id
) => {

  const patient = await getPatient(user_id);

  const record = await helpModel.markMessageDelivered(

    patient.patient_id,

    message_id,

    user_id

  );

  return sanitizeMessage(record);

};


// -------------------------------------------------------- Mark Message As Read -------------------------------------------------------- //

const markMessageRead = async (
  user_id,
  message_id
) => {

  const patient = await getPatient(user_id);

  const record = await helpModel.markMessageRead(

    patient.patient_id,

    message_id,

    user_id

  );

  return sanitizeMessage(record);

};


// -------------------------------------------------------- Soft Delete Message -------------------------------------------------------- //

const softDeleteMessage = async (
  user_id,
  message_id
) => {

  const patient = await getPatient(user_id);

  const record = await helpModel.softDeleteMessage(

    patient.patient_id,

    message_id,

    user_id

  );

  if (!record) {

    throw createError(
      "Message not found",
      404
    );

  }


  // Keep encrypted files for data retention.
  return {

    message_id: record.message_id,

    deleted: true,

    deleted_at: record.deleted_at

  };

};


// -------------------------------------------------------- All Exports -------------------------------------------------------- //

module.exports = {

  getFaqCategories,

  getFaqs,

  createTicket,

  getLatestTicket,

  getMessages,

  sendMessage,

  sendAttachment,

  sendVoice,

  downloadAttachment,

  markMessageDelivered,

  markMessageRead,

  softDeleteMessage

};