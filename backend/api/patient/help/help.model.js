// -------------------------------------------------------- All Imports -------------------------------------------------------- //

const db = require("../../../knex_db/db");


// -------------------------------------------------------- Database Tables -------------------------------------------------------- //

const tables = {

  faqs: "patient_help_faqs",

  tickets: "patient_help_tickets",

  messages: "patient_help_messages"

};


// -------------------------------------------------------- Patient Profile -------------------------------------------------------- //

// Find the patient profile using the authenticated user ID.
const findPatientByUserId = (user_id) => {

  return db("patient")
    .where({ user_id })
    .first(
      "patient_id",
      "user_id"
    );

};


// -------------------------------------------------------- FAQ Categories -------------------------------------------------------- //

// Get all active FAQ categories with their total question count.
const getFaqCategories = async () => {

  const categories = await db(tables.faqs)
    .where("is_active", true)
    .select(
      "category_slug",
      "category_name",
      "category_description",
      "category_order"
    )
    .count("faq_id as total_questions")
    .groupBy(
      "category_slug",
      "category_name",
      "category_description",
      "category_order"
    )
    .orderBy("category_order", "asc")
    .orderBy("category_slug", "asc");

  return categories.map((category) => ({

    ...category,

    total_questions: Number(category.total_questions)

  }));

};


// -------------------------------------------------------- FAQ Questions And Answers -------------------------------------------------------- //

// Get active FAQ questions using category and search filters.
const getFaqs = async ({
  category,
  search
} = {}) => {

  const query = db(tables.faqs)
    .where("is_active", true)
    .select(
      "faq_id",
      "category_slug",
      "category_name",
      "question",
      "answer",
      "display_order"
    );

  // Filter questions by category.
  if (category && category !== "all") {

    query.where("category_slug", category);

  }

  // Search questions, answers and category names.
  if (search) {

    const searchTerm = `%${search}%`;

    query.andWhere(function () {

      this.whereILike("question", searchTerm)
        .orWhereILike("answer", searchTerm)
        .orWhereILike("category_name", searchTerm);

    });

  }

  return query
    .orderBy("category_order", "asc")
    .orderBy("display_order", "asc")
    .orderBy("faq_id", "asc");

};


// -------------------------------------------------------- Support Ticket Fields -------------------------------------------------------- //

const ticketFields = [

  "ticket_id",

  "patient_id",

  "category",

  "subject",

  "description",

  "contact_method",

  "status",

  "resolved_at",

  "created_at",

  "updated_at"

];


// -------------------------------------------------------- Raise A Ticket -------------------------------------------------------- //

// Create a new support ticket for the patient.
const createTicket = async (
  patient_id,
  data
) => {

  const [ticket] = await db(tables.tickets)
    .insert({

      patient_id,

      category: data.category,

      subject: data.subject,

      description: data.description,

      contact_method: data.contact_method,

      status: "Open"

    })
    .returning(ticketFields);

  return ticket;

};


// -------------------------------------------------------- Ticket Status -------------------------------------------------------- //

// Get the latest support ticket belonging to the patient.
const getLatestTicket = (patient_id) => {

  return db(tables.tickets)
    .where({ patient_id })
    .select(ticketFields)
    .orderBy("created_at", "desc")
    .orderBy("ticket_id", "desc")
    .first();

};


// -------------------------------------------------------- Chat Message Fields -------------------------------------------------------- //

// Define message fields without exposing private file keys.
const messageFields = [

  "message_id",

  "patient_id",

  "sender_user_id",

  "sender_role",

  "message_type",

  "message",

  "original_filename",

  "mime_type",

  "file_size",

  "duration_ms",

  "delivered_at",

  "read_at",

  "created_at",

  "updated_at"

];


// -------------------------------------------------------- Active Message Query -------------------------------------------------------- //

// Get messages belonging to the patient that are not deleted.
const activeMessageQuery = (patient_id) => {

  return db(tables.messages)
    .where({

      patient_id,

      is_deleted: false

    });

};


// -------------------------------------------------------- Chat History -------------------------------------------------------- //

// Get text, attachment and voice messages with pagination.
const getMessages = async (
  patient_id,
  {
    page = 1,
    limit = 20
  } = {}
) => {

  const query = activeMessageQuery(patient_id);

  const offset = (page - 1) * limit;

  const [messages, count] = await Promise.all([

    query.clone()
      .select(messageFields)
      .orderBy("created_at", "desc")
      .orderBy("message_id", "desc")
      .limit(limit)
      .offset(offset),

    query.clone()
      .count("message_id as total")
      .first()

  ]);

  const total = Number(count.total);

  return {

    messages: messages.reverse(),

    total,

    page,

    limit,

    totalPages: Math.ceil(total / limit)

  };

};


// -------------------------------------------------------- Get Single Message -------------------------------------------------------- //

// Get a specific active message belonging to the patient.
const getMessageById = (
  patient_id,
  message_id
) => {

  return activeMessageQuery(patient_id)
    .where({ message_id })
    .first(messageFields);

};


// -------------------------------------------------------- Send Text Message -------------------------------------------------------- //

// Save a text message sent by the authenticated patient.
const createMessage = async (
  patient_id,
  user_id,
  message
) => {

  const [record] = await db(tables.messages)
    .insert({

      patient_id,

      sender_user_id: user_id,

      sender_role: "Patient",

      message_type: "Text",

      message

    })
    .returning(messageFields);

  return record;

};


// -------------------------------------------------------- Send Chat Attachment And Voice Message -------------------------------------------------------- //

// Save file metadata and encrypted storage reference.
const createAttachment = async (
  patient_id,
  user_id,
  data,
  messageType = "Attachment"
) => {

  if (
    !["Attachment", "Voice"].includes(messageType)
  ) {

    throw new Error("Invalid attachment message type");

  }

  const [record] = await db(tables.messages)
    .insert({

      patient_id,

      sender_user_id: user_id,

      sender_role: "Patient",

      message_type: messageType,

      message: data.message || null,

      original_filename: data.original_filename,

      mime_type: data.mime_type,

      file_size: data.file_size,

      file_key: data.file_key,

      duration_ms: messageType === "Voice"
        ? data.duration_ms ?? null
        : null

    })
    .returning(messageFields);

  return record;

};


// -------------------------------------------------------- Download Attachment And Voice Message -------------------------------------------------------- //

// Retrieve private file metadata for the service layer.
const getAttachment = (
  patient_id,
  message_id
) => {

  return activeMessageQuery(patient_id)
    .where({ message_id })
    .whereIn("message_type", [

      "Attachment",

      "Voice"

    ])
    .whereNotNull("file_key")
    .first(

      "message_id",

      "patient_id",

      "message_type",

      "original_filename",

      "mime_type",

      "file_size",

      "file_key",

      "duration_ms"

    );

};


// -------------------------------------------------------- Mark Message As Delivered -------------------------------------------------------- //

// Mark an incoming support message as delivered to the patient.
const markMessageDelivered = async (
  patient_id,
  message_id,
  user_id
) => {

  const [record] = await activeMessageQuery(patient_id)
    .where({

      message_id,

      sender_role: "Support"

    })
    .whereNot("sender_user_id", user_id)
    .whereExists(function () {

      this.select("patient_id")
        .from("patient")
        .where({

          patient_id,

          user_id

        });

    })
    .whereNull("delivered_at")
    .update({

      delivered_at: db.fn.now(),

      updated_at: db.fn.now()

    })
    .returning(messageFields);

  return record || null;

};


// -------------------------------------------------------- Mark Message As Read -------------------------------------------------------- //

// Mark an incoming support message as read by the patient.
const markMessageRead = async (
  patient_id,
  message_id,
  user_id
) => {

  const [record] = await activeMessageQuery(patient_id)
    .where({

      message_id,

      sender_role: "Support"

    })
    .whereNot("sender_user_id", user_id)
    .whereExists(function () {

      this.select("patient_id")
        .from("patient")
        .where({

          patient_id,

          user_id

        });

    })
    .whereNull("read_at")
    .update({

      delivered_at: db.raw(
        "COALESCE(delivered_at, CURRENT_TIMESTAMP)"
      ),

      read_at: db.fn.now(),

      updated_at: db.fn.now()

    })
    .returning(messageFields);

  return record || null;

};


// -------------------------------------------------------- Soft Delete Message -------------------------------------------------------- //

// Soft delete a message sent by the authenticated patient.
const softDeleteMessage = async (
  patient_id,
  message_id,
  user_id
) => {

  const [record] = await activeMessageQuery(patient_id)
    .where({

      message_id,

      sender_user_id: user_id,

      sender_role: "Patient"

    })
    .whereExists(function () {

      this.select("patient_id")
        .from("patient")
        .where({

          patient_id,

          user_id

        });

    })
    .update({

      is_deleted: true,

      deleted_at: db.fn.now(),

      deleted_by: user_id,

      updated_at: db.fn.now()

    })
    .returning([

      "message_id",

      "is_deleted",

      "deleted_at"

    ]);

  return record || null;

};


// -------------------------------------------------------- Local Database Verification -------------------------------------------------------- //

// Verify that file uploads are using the local test database.
const isLocalTestDatabase = async () => {

  const { rows } = await db.raw(`
    SELECT
      current_database() AS db,
      host(inet_server_addr()) AS host
  `);

  return (

    rows[0].db === "telemedicine_db" &&

    [
      "127.0.0.1",
      "::1",
      null
    ].includes(rows[0].host)

  );

};


// -------------------------------------------------------- All Exports -------------------------------------------------------- //

module.exports = {

  findPatientByUserId,

  getFaqCategories,

  getFaqs,

  createTicket,

  getLatestTicket,

  getMessages,

  getMessageById,

  createMessage,

  createAttachment,

  getAttachment,

  markMessageDelivered,

  markMessageRead,

  softDeleteMessage,

  isLocalTestDatabase

};