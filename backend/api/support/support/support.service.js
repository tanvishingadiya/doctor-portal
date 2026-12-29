const supportModel = require("./support.model");

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Build an Error with HTTP status metadata for the central error handler
const serviceError = (message, statusCode) =>
  Object.assign(new Error(message), { statusCode, status: statusCode });

// Format timestamp as "DD MMM YYYY" (UTC) for ticket tables and cards
const formatDate = (val) => {
  const d = val ? new Date(val) : null;
  if (!d || Number.isNaN(d.getTime())) return null;
  return `${String(d.getUTCDate()).padStart(2, "0")} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
};

// Format timestamp as "hh:mm AM/PM" (UTC) for message bubbles
const formatTime = (val) => {
  const d = val ? new Date(val) : null;
  if (!d || Number.isNaN(d.getTime())) return null;
  const h24 = d.getUTCHours();
  const h12 = String(h24 % 12 || 12).padStart(2, "0");
  return `${h12}:${String(d.getUTCMinutes()).padStart(2, "0")} ${h24 >= 12 ? "PM" : "AM"}`;
};

// Parse "YYYY-MM-DD" or "DD MMM YYYY" into a full-day UTC [start, end) range
const parseDateRange = (raw) => {
  const trimmed = typeof raw === "string" ? raw.trim() : "";
  if (!trimmed) return null;

  let y, m, d;
  const iso = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const disp = !iso && trimmed.match(/^(\d{1,2})\s+([A-Za-z]{3})\s+(\d{4})$/);

  if (iso) {
    [y, m, d] = [Number(iso[1]), Number(iso[2]) - 1, Number(iso[3])];
  } else if (disp) {
    d = Number(disp[1]);
    m = MONTHS.findIndex((mon) => mon.toLowerCase() === disp[2].toLowerCase());
    y = Number(disp[3]);
  } else {
    throw serviceError("Invalid date filter format. Use YYYY-MM-DD or DD MMM YYYY", 400);
  }

  // Verify calendar rollover (e.g. reject Feb 30)
  const startDateUtc = new Date(Date.UTC(y, m, d));
  if (m < 0 || startDateUtc.getUTCFullYear() !== y || startDateUtc.getUTCMonth() !== m || startDateUtc.getUTCDate() !== d) {
    throw serviceError("Invalid calendar date", 400);
  }

  return { startDateUtc, endDateUtc: new Date(Date.UTC(y, m, d + 1)) };
};

// Shape a support_tickets row for API responses
const formatTicket = (t) => ({
  id: t.id,
  ticket_code: t.ticket_code,
  subject: t.subject,
  description: t.description,
  category: t.category,
  priority: t.priority,
  status: t.status,
  created_at: t.created_at,
  updated_at: t.updated_at,
  createdDate: formatDate(t.created_at),
  lastUpdated: formatDate(t.updated_at),
});

// Shape a message thread item and mark whether the current user sent it
const formatMessage = (msg, currentUserId) => {
  const fullName = [msg.sender_first_name, msg.sender_last_name].filter(Boolean).join(" ").trim();
  const isUser = msg.sender_type === "user" && Number(msg.sender_id) === Number(currentUserId);
  const bodyText = msg.body ?? msg.message ?? "";

  return {
    id: msg.id,
    ticket_id: msg.ticket_id,
    sender_id: msg.sender_id,
    sender_type: msg.sender_type,
    sender: isUser ? "You" : `${fullName || "Support"} (${msg.sender_role})`,
    sender_name: fullName,
    sender_role: msg.sender_role,
    isUser,
    text: bodyText,
    message: bodyText,
    message_type: msg.message_type,
    time: formatTime(msg.created_at),
    created_at: msg.created_at,
    updated_at: msg.updated_at,
  };
};

// Shape profile fields to match the Support Profile form
const formatProfile = (p) => ({
  id: p.id,
  firstName: p.first_name,
  lastName: p.last_name,
  email: p.email,
  contactNumber: p.phone,
  gender: p.gender || "",
  city: p.city || "",
  state: p.state || "",
  country: p.country || "",
  profileImage: p.profile_image || null,
  role_id: p.role_id,
  role: p.role_name,
  status: p.status,
  is_email_verified: p.is_email_verified,
  created_at: p.created_at,
  updated_at: p.updated_at,
});

// Get paginated tickets for the logged-in user with filters and search
const getMyTickets = async (userId, query) => {
  const page = Number(query.page) > 0 ? Number(query.page) : 1;
  const limit = Number(query.limit) > 0 ? Math.min(Number(query.limit), 100) : 5;
  const dateRange = parseDateRange(query.date);

  const { tickets, total } = await supportModel.listMyTickets({
    userId,
    search: typeof query.search === "string" ? query.search.trim() : "",
    status: typeof query.status === "string" ? query.status.trim() : "",
    category: typeof query.category === "string" ? query.category.trim() : "",
    startDateUtc: dateRange?.startDateUtc || null,
    endDateUtc: dateRange?.endDateUtc || null,
    page,
    limit,
  });

  return {
    tickets: tickets.map(formatTicket),
    pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
};

// Create a new support ticket for the logged-in user
const createMyTicket = async (userId, body) =>
  formatTicket(
    await supportModel.createTicket({
      userId,
      subject: body.subject,
      description: body.description,
      category: body.category,
      priority: body.priority,
      initialMessage: body.message,
    })
  );

// Get ticket summary and message thread for the details page
const getMyTicketDetails = async (userId, ticketIdentifier) => {
  const ticket = await supportModel.findMyTicketByIdentifier(userId, ticketIdentifier);
  if (!ticket) throw serviceError("Ticket not found", 404);

  const messages = await supportModel.listTicketMessages(ticket.id);
  const fullName = [ticket.user_first_name, ticket.user_last_name].filter(Boolean).join(" ").trim();

  return {
    ticket: { ...formatTicket(ticket), user: fullName, user_email: ticket.user_email, role: ticket.user_role },
    messages: messages.map((m) => formatMessage(m, userId)),
  };
};

// Post a reply message to an open/active ticket owned by the user
const sendMyTicketMessage = async (userId, ticketIdentifier, body) => {
  const ticket = await supportModel.findMyTicketByIdentifier(userId, ticketIdentifier);
  if (!ticket) throw serviceError("Ticket not found", 404);
  if (String(ticket.status).toLowerCase() === "closed") {
    throw serviceError("Cannot send messages on a closed ticket", 400);
  }

  const attachmentUrl = typeof body.attachment_url === "string" ? body.attachment_url.trim() : null;
  const messageType = body.message_type || (attachmentUrl ? "file" : "text");
  const rawMessage = (body.message ?? body.text ?? "").trim();
  const messageText = rawMessage || (messageType === "voice" ? "Voice message" : attachmentUrl || "Attachment");

  const created = await supportModel.addTicketMessage({
    ticketId: ticket.id,
    senderId: userId,
    senderType: "user",
    message: messageText,
    messageType,
  });

  return formatMessage(created, userId);
};

// Get the logged-in user's support profile
const getProfile = async (userId) => {
  const profile = await supportModel.findProfileByUserId(userId);
  if (!profile) throw serviceError("Profile not found", 404);
  return formatProfile(profile);
};

// Update profile fields across users and support_profiles after duplicate checks
const updateProfile = async (userId, payload) => {
  const existing = await supportModel.findProfileByUserId(userId);
  if (!existing) throw serviceError("Profile not found", 404);

  const values = {
    first_name: payload.firstName ?? payload.first_name,
    last_name: payload.lastName ?? payload.last_name,
    email: payload.email,
    phone: payload.contactNumber ?? payload.phone,
    state: payload.state,
    country: payload.country,
    gender: payload.gender,
    city: payload.city,
    profile_image: payload.profileImage ?? payload.profile_image,
  };

  if (values.email !== undefined && values.email !== existing.email) {
    if (await supportModel.findOtherUserByField("email", values.email, userId)) {
      throw serviceError("Email is already registered", 409);
    }
  }
  if (values.phone !== undefined && values.phone !== existing.phone) {
    if (await supportModel.findOtherUserByField("phone", values.phone, userId)) {
      throw serviceError("Phone number is already registered", 409);
    }
  }

  const pick = (keys) =>
    Object.fromEntries(keys.filter((k) => values[k] !== undefined).map((k) => [k, values[k]]));

  const updated = await supportModel.updateProfileByUserId(
    userId,
    pick(["first_name", "last_name", "email", "phone", "state", "country"]),
    pick(["gender", "city", "profile_image"])
  );

  return formatProfile(updated);
};

module.exports = {
  getMyTickets,
  createMyTicket,
  getMyTicketDetails,
  sendMyTicketMessage,
  getProfile,
  updateProfile,
};
