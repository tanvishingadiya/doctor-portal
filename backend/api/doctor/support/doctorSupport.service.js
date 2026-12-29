const model = require("./doctorSupport.model");
const { validateTicket } = require("./doctorSupport.validator");
const { unlinkStorageKey } = require("./doctorSupport.upload");

const httpError = (status, message) => {
  const error = new Error(message);
  error.status = status;
  return error;
};

const createTicket = async (userId, body) => {
  const values = validateTicket(body);
  const ticket = await model.createTicket(userId, values);

  if (!ticket) {
    throw httpError(404, "Doctor account not found.");
  }

  return {
    id: ticket.id,
    ticketCode: ticket.ticket_code,
    category: ticket.category,
    priority: ticket.priority,
    subject: ticket.subject,
    description: ticket.description,
    status: ticket.status,
    createdDate: ticket.created_at,
    lastUpdated: ticket.updated_at,
  };
};

const listTickets = (userId) => model.listTickets(userId);

const addAttachment = async (userId, rawTicketId, file) => {
  if (!file) {
    throw httpError(400, "Attachment file is required.");
  }

  try {
    const ticketId = Number(rawTicketId);

    if (
      !Number.isSafeInteger(ticketId) ||
      ticketId < 1 ||
      ticketId > 2147483647
    ) {
      throw httpError(400, "Invalid ticket ID.");
    }

    const attachment = await model.addAttachment(userId, ticketId, file);

    if (!attachment) {
      throw httpError(404, "Support ticket not found.");
    }

    return {
      id: attachment.id,
      ticketId: attachment.ticket_id,
      originalName: attachment.original_name,
      mimeType: attachment.mime_type,
      sizeBytes: attachment.size_bytes,
      createdAt: attachment.created_at,
    };
  } catch (error) {
    try {
      await unlinkStorageKey(file.filename);
    } catch (cleanupError) {
      console.error("Attachment cleanup failed:", cleanupError.message);
    }

    throw error;
  }
};

module.exports = {
  createTicket,
  listTickets,
  addAttachment,
};
