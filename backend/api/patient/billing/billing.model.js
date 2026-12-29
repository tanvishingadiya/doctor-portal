// Database query helpers for Insurance & Billing module
const db = require("../../../knex_db/db");

// Helper: match invoice by numeric id OR invoice_no (e.g. "INV-1023")
const invoiceWhere = (idOrNo, userId) =>
  /^\d+$/.test(String(idOrNo))
    ? { id: Number(idOrNo), user_id: userId }
    : { invoice_no: String(idOrNo).trim(), user_id: userId };

// Helper: generate unique sequential code like INV-1023 or RCPT-1001
const generateCode = async (table, column, prefix, baseNum) => {
  const latest = await db(table).select("id").orderBy("id", "desc").first();
  const candidate = `${prefix}-${baseNum + (latest ? latest.id : 0)}`;
  const exists = await db(table).where({ [column]: candidate }).first();
  return exists ? `${prefix}-${Date.now()}` : candidate;
};

// User lookup (for patient display name & email)
const findUserSummaryById = (userId) =>
  db("users")
    .select("id", "first_name", "last_name", "email")
    .where({ id: userId, is_deleted: false })
    .first();

// Insurance queries (supports multiple policies per user)
const findInsurancesByUserId = (userId) =>
  db("insurances").where({ user_id: userId }).orderBy("created_at", "desc").orderBy("id", "desc");

const findInsuranceByUserId = (userId) =>
  db("insurances").where({ user_id: userId }).orderBy("created_at", "desc").orderBy("id", "desc").first();

const findInsuranceById = (id, userId) =>
  db("insurances").where({ id, user_id: userId }).first();

const createInsurance = async (data) =>
  (await db("insurances").insert(data).returning("*"))[0];

const updateInsurance = async (id, userId, data) => {
  const [updated] = await db("insurances")
    .where({ id, user_id: userId })
    .update({ ...data, updated_at: db.fn.now() })
    .returning("*");
  return updated || null;
};

// Delete insurance and return its documents so local files can also be cleaned up
const deleteInsurance = (id, userId) =>
  db.transaction(async (trx) => {
    const query = trx("insurances").where({ user_id: userId });
    if (id != null) query.andWhere({ id });
    const rows = await query.select("id");
    if (!rows.length) return { deletedCount: 0, documents: [] };

    const ids = rows.map((r) => r.id);
    const documents = await trx("insurance_documents").whereIn("insurance_id", ids).select("*");
    const deletedCount = await trx("insurances").whereIn("id", ids).andWhere({ user_id: userId }).del();
    return { deletedCount, documents };
  });

// Policy document queries
const findDocumentsByUserId = (userId) =>
  db("insurance_documents").where({ user_id: userId }).orderBy("uploaded_at", "desc").orderBy("id", "desc");

const findDocumentsByInsuranceId = (insuranceId, userId) =>
  db("insurance_documents").where({ insurance_id: insuranceId, user_id: userId }).orderBy("uploaded_at", "desc").orderBy("id", "desc");

const findDocumentById = (id, userId) =>
  db("insurance_documents").where({ id, user_id: userId }).first();

const createDocument = async (data) =>
  (await db("insurance_documents").insert(data).returning("*"))[0];

const updateDocumentShare = async (id, userId, { sharedWith, shareToken }) => {
  const [updated] = await db("insurance_documents")
    .where({ id, user_id: userId })
    .update({ shared_with: sharedWith, share_token: shareToken, updated_at: db.fn.now() })
    .returning("*");
  return updated || null;
};

const deleteDocumentById = async (id, userId) =>
  (await db("insurance_documents").where({ id, user_id: userId }).del().returning("*"))[0] || null;

// Invoice queries (Page 1 Billing Records & Page 2 Invoice Details)
const findInvoicesByUserId = (userId) =>
  db("invoices")
    .where({ user_id: userId })
    .whereNotNull("invoice_no")
    .orderBy("billing_date", "desc")
    .orderBy("id", "desc");

const findInvoiceByIdOrNo = (idOrNo, userId) =>
  db("invoices").where(invoiceWhere(idOrNo, userId)).first();

const findInvoiceByNo = (invoiceNo) =>
  db("invoices").where({ invoice_no: invoiceNo }).first();

const generateUniqueInvoiceNo = () => generateCode("invoices", "invoice_no", "INV", 1023);

const createInvoice = async (data) =>
  (await db("invoices").insert(data).returning("*"))[0];

const updateInvoiceStatus = async (idOrNo, userId, status) => {
  const [updated] = await db("invoices")
    .where(invoiceWhere(idOrNo, userId))
    .update({ status, updated_at: db.fn.now() })
    .returning("*");
  return updated || null;
};

// Payment History queries stored on invoices (no separate payments table)
const findPaymentsByUserId = (userId, { type, status } = {}) => {
  const query = db("invoices")
    .where({ user_id: userId })
    .where((qb) => qb.whereNotNull("receipt_no").orWhereNotNull("paid_on"));
  if (type) query.andWhereRaw("LOWER(payment_type) = ?", [type.toLowerCase()]);
  if (status) query.andWhereRaw("LOWER(status) = ?", [status.toLowerCase()]);
  return query.orderBy("paid_on", "desc").orderBy("id", "desc");
};

const findPaymentById = (id, userId) =>
  db("invoices")
    .where({ id, user_id: userId })
    .where((qb) => qb.whereNotNull("receipt_no").orWhereNotNull("paid_on"))
    .first();

const findSuccessfulPaymentByInvoiceId = (invoiceId, userId) =>
  db("invoices")
    .where({ id: invoiceId, user_id: userId })
    .whereNotNull("receipt_no")
    .whereRaw("LOWER(status) = ?", ["success"])
    .first();

const generateUniqueReceiptNo = () => generateCode("invoices", "receipt_no", "RCPT", 1001);

const createPayment = async (data, existingInvoiceId = null) => {
  if (existingInvoiceId) {
    const [updated] = await db("invoices")
      .where({ id: existingInvoiceId, user_id: data.user_id })
      .update({
        receipt_no: data.receipt_no,
        payment_type: data.payment_type,
        doctor_name: data.doctor_name,
        payment_method: data.payment_method,
        paid_on: data.paid_on,
        status: data.status,
        ...(data.service ? { service: data.service } : {}),
        updated_at: db.fn.now(),
      })
      .returning("*");
    return updated;
  }

  const [created] = await db("invoices")
    .insert({
      user_id: data.user_id,
      invoice_no: null,
      service: data.service || "Payment",
      billing_date: data.paid_on,
      consultation_fee: data.amount,
      additional_charges: 0,
      total_amount: data.amount,
      insurance_applied: false,
      covered_amount: 0,
      final_amount: data.amount,
      status: data.status,
      receipt_no: data.receipt_no,
      payment_type: data.payment_type,
      doctor_name: data.doctor_name,
      payment_method: data.payment_method,
      paid_on: data.paid_on,
    })
    .returning("*");
  return created;
};

module.exports = {
  findUserSummaryById,
  findInsurancesByUserId,
  findInsuranceByUserId,
  findInsuranceById,
  createInsurance,
  updateInsurance,
  deleteInsurance,
  findDocumentsByUserId,
  findDocumentsByInsuranceId,
  findDocumentById,
  createDocument,
  updateDocumentShare,
  deleteDocumentById,
  findInvoicesByUserId,
  findInvoiceByIdOrNo,
  findInvoiceByNo,
  generateUniqueInvoiceNo,
  createInvoice,
  updateInvoiceStatus,
  findPaymentsByUserId,
  findPaymentById,
  findSuccessfulPaymentByInvoiceId,
  generateUniqueReceiptNo,
  createPayment,
};
