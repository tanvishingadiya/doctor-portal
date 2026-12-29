const db = require("../../../knex_db/db");

const invoiceQuery = (doctorUserId) =>
  db("doctor_invoices as invoice")
    .join("doctor as doctor", "doctor.doc_id", "invoice.doctor_id")
    .where("doctor.user_id", doctorUserId);

const withPatient = (query) => query
  .join("patient", "patient.patient_id", "invoice.patient_id")
  .join("users as patient_user", "patient_user.id", "patient.user_id");

const listInvoices = (doctorUserId, filters) => {
  const query = withPatient(invoiceQuery(doctorUserId));
  if (filters.status) query.where("invoice.status", filters.status);
  if (filters.consultation_type) query.where("invoice.consultation_type", filters.consultation_type);
  if (filters.payment_source) query.where("invoice.payment_source", filters.payment_source);
  if (filters.from_at) {
    query.where("invoice.issued_at", ">=", filters.from_at)
      .where("invoice.issued_at", "<", filters.before_at);
  }
  if (filters.from) query.where("invoice.issued_at", ">=", `${filters.from}T00:00:00Z`);
  if (filters.to) {
    query.whereRaw("invoice.issued_at < ((?::date + 1)::timestamp AT TIME ZONE 'UTC')", [filters.to]);
  }
  if (filters.search) {
    query.andWhere(function () {
      this.whereRaw("strpos(lower(invoice.invoice_number), lower(?)) > 0", [filters.search])
        .orWhereRaw("strpos(lower(concat_ws(' ', patient_user.first_name, patient_user.last_name)), lower(?)) > 0", [filters.search]);
    });
  }
  return query.select([
    "invoice.invoice_number", "invoice.patient_id", "invoice.consultation_type",
    "invoice.currency", "invoice.total_minor", "invoice.status", "invoice.payment_source",
    "invoice.payment_method", "invoice.issued_at",
    db.raw("EXTRACT(YEAR FROM age(CURRENT_DATE, patient.date_of_birth))::int AS age"),
    "patient_user.first_name as patient_first_name", "patient_user.last_name as patient_last_name",
  ]).orderBy("invoice.issued_at", "desc").orderBy("invoice.id", "desc")
    .offset(filters.offset).limit(filters.limit);
};

const findInvoice = (doctorUserId, invoiceNumber) => withPatient(invoiceQuery(doctorUserId))
  .join("users as doctor_user", "doctor_user.id", "doctor.user_id")
  .where("invoice.invoice_number", invoiceNumber)
  .first([
    "invoice.*", "patient_user.first_name as patient_first_name",
    db.raw("EXTRACT(YEAR FROM age(CURRENT_DATE, patient.date_of_birth))::int AS age"),
    "patient_user.last_name as patient_last_name", "patient_user.email as patient_email",
    "patient_user.phone as patient_phone", "doctor_user.first_name as doctor_first_name",
    "doctor_user.last_name as doctor_last_name",
  ]);

const summarizeInvoices = (doctorUserId) => invoiceQuery(doctorUserId)
  .groupBy("invoice.currency").orderBy("invoice.currency")
  .select("invoice.currency", db.raw(`
    COALESCE(SUM(invoice.total_minor) FILTER (WHERE invoice.status = 'paid'), 0) AS paid_minor,
    COALESCE(SUM(invoice.total_minor) FILTER (WHERE invoice.status = 'pending'), 0) AS outstanding_minor,
    COUNT(*) FILTER (WHERE invoice.claim_status = 'in_progress') AS claims_in_progress,
    COALESCE(SUM(invoice.fee_minor) FILTER (WHERE invoice.status = 'paid'), 0) AS gross_earnings_minor
  `));

module.exports = { listInvoices, findInvoice, summarizeInvoices };

// Test the current status and ownership in the same write to avoid stale actions.
module.exports.changeStatus = async (userId, number, paid) => {
  const changes = paid
    ? { status: "paid", paid_at: db.fn.now() }
    : { status: "pending", paid_at: null };
  return db("doctor_invoices")
    .whereIn("doctor_id", db("doctor").select("doc_id").where("user_id", userId))
    .where({ invoice_number: number, status: paid ? "pending" : "failed" })
    .update(changes);
};
