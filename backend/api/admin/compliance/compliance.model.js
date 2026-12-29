const db = require("../../../knex_db/db");

const providerColumns = [
  "d.doc_id", "d.user_id", "u.first_name", "u.last_name", "u.email",
  "d.license_number", "d.license_type", "d.medical_registration_number",
  "d.issuing_authority", "d.license_issue_date", "d.license_start_date",
  "d.license_expiry_date", "d.medical_license_document", "d.verification_status",
  "u.status as account_status", "u.is_verified",
  db.raw(`(SELECT pd.created_at FROM provider_documents pd
    WHERE pd.doc_id = d.doc_id AND pd.document_type = 'medical_license'
      AND pd.file_path = d.medical_license_document
    ORDER BY pd.created_at DESC, pd.id DESC LIMIT 1) AS medical_license_document_submitted_at`),
];

const providers = (knex = db) => knex("doctor as d")
  .join("users as u", "u.id", "d.user_id").where("u.is_deleted", false);

const getProvider = (id, knex = db) => providers(knex).select(providerColumns).where("d.doc_id", id).first();

const providerRows = async ({ filters = {}, limit, offset, knex = db }) => {
  const query = providers(knex).select(providerColumns);
  if (filters.search) {
    const p = `%${filters.search}%`;
    query.andWhere((q) => q.whereILike("u.first_name", p).orWhereILike("u.last_name", p)
      .orWhereRaw("concat(u.first_name, ' ', u.last_name) ILIKE ?", [p])
      .orWhereILike("u.email", p).orWhereILike("d.license_number", p));
  }
  if (filters.verificationStatus) query.where("d.verification_status", filters.verificationStatus);
  if (filters.accountStatus) query.where("u.status", filters.accountStatus);
  query.orderBy("d.doc_id");
  if (Number.isInteger(limit) && limit > 0) query.limit(limit);
  if (Number.isInteger(offset) && offset > 0) query.offset(offset);
  return query;
};

const countProviders = async (where = {}) => {
  const row = await providers().count({ total: "d.doc_id" }).modify((q) => {
    if (where.verificationStatus) q.where("d.verification_status", where.verificationStatus);
  }).first();
  return Number(row?.total || 0);
};

const listConsents = (filters, limit, offset) => {
  const q = db("consent_records as c")
    .join("patient as p", "p.patient_id", "c.patient_id")
    .join("users as pu", "pu.id", "p.user_id")
    .leftJoin("doctor as d", "d.doc_id", "c.doc_id")
    .leftJoin("users as du", "du.id", "d.user_id")
    .select("c.*", "p.patient_id", "pu.first_name as patient_first_name", "pu.last_name as patient_last_name",
      "d.doc_id", "du.first_name as provider_first_name", "du.last_name as provider_last_name");
  if (filters.patientId) q.where("c.patient_id", filters.patientId);
  if (filters.providerId) q.where("c.doc_id", filters.providerId);
  if (filters.status) q.where("c.consent_status", filters.status);
  if (filters.type) q.where("c.consent_type", filters.type);
  return q.orderBy("c.event_at", "desc").orderBy("c.id", "desc").limit(limit).offset(offset);
};

const countConsents = (filters) => {
  const q = db("consent_records as c");
  if (filters.patientId) q.where("c.patient_id", filters.patientId);
  if (filters.providerId) q.where("c.doc_id", filters.providerId);
  if (filters.status) q.where("c.consent_status", filters.status);
  if (filters.type) q.where("c.consent_type", filters.type);
  return q.count({ total: "c.id" }).first().then((row) => Number(row?.total || 0));
};

const getConsent = (id) => db("consent_records as c")
  .join("patient as p", "p.patient_id", "c.patient_id").join("users as pu", "pu.id", "p.user_id")
  .leftJoin("doctor as d", "d.doc_id", "c.doc_id").leftJoin("users as du", "du.id", "d.user_id")
  .select("c.*", "p.patient_id", "pu.first_name as patient_first_name", "pu.last_name as patient_last_name",
    "d.doc_id", "du.first_name as provider_first_name", "du.last_name as provider_last_name")
  .where("c.id", id).first();

const insertConsent = (trx, data) => trx("consent_records").insert(data).returning("*").then((rows) => rows[0]);

const listAudits = (limit, offset) => db("compliance_audit_logs as a")
  .join("doctor as d", "d.doc_id", "a.doc_id").join("users as u", "u.id", "d.user_id")
  .leftJoin("users as actor", "actor.id", "a.actor_user_id")
  .select("a.*", "u.first_name as provider_first_name", "u.last_name as provider_last_name",
    "actor.first_name as actor_first_name", "actor.last_name as actor_last_name", "u.status as current_account_status",
    "d.verification_status as current_verification_status")
  .orderBy("a.occurred_at", "desc").orderBy("a.id", "desc").limit(limit).offset(offset);
const countAudits = () => db("compliance_audit_logs").count({ total: "id" }).first().then((row) => Number(row?.total || 0));

const getAudit = (id) => listAudits(1, 0).where("a.id", id).first();
const insertAudit = (trx, data) => trx("compliance_audit_logs").insert(data).returning("*").then((rows) => rows[0]);
const recentConsents = (limit) => db("consent_records as c").join("patient as p", "p.patient_id", "c.patient_id")
  .join("users as pu", "pu.id", "p.user_id").leftJoin("doctor as d", "d.doc_id", "c.doc_id")
  .leftJoin("users as du", "du.id", "d.user_id")
  .select("c.*", "pu.first_name as patient_first_name", "pu.last_name as patient_last_name",
    "du.first_name as provider_first_name", "du.last_name as provider_last_name")
  .orderBy("c.event_at", "desc").limit(limit);

module.exports = { providers, getProvider, providerRows, countProviders, listConsents, countConsents, getConsent, insertConsent,
  listAudits, countAudits, getAudit, insertAudit, recentConsents };
