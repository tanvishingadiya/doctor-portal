const db = require("../../../knex_db/db");
const model = require("./compliance.model");
const providersService = require("../providers/providers.service");
const { classifyLicenseExpiry, getLocalCalendarDate, EXPIRING_SOON_DAYS, TIME_ZONE } = require("../../../utils/licenseExpiry");
const { createServiceError, parsePagination } = require("../../../utils/serviceHelpers");

const dayNumber = (date) => {
  if (!date) return null;
  const calendar = date instanceof Date ? getLocalCalendarDate(date, TIME_ZONE) : String(date).slice(0, 10);
  const match = calendar.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;
  const [, y, m, d] = match.map(Number);
  const stamp = Date.UTC(y, m - 1, d);
  const check = new Date(stamp);
  if (check.getUTCFullYear() !== y || check.getUTCMonth() !== m - 1 || check.getUTCDate() !== d) return null;
  return Math.floor(stamp / 86400000);
};

const presentProvider = (row, today = getLocalCalendarDate()) => {
  const expiryClassification = classifyLicenseExpiry(row.license_expiry_date, today);
  const expiryDay = dayNumber(row.license_expiry_date);
  const todayDay = dayNumber(today);
  const asCalendarDate = (value) => value instanceof Date ? getLocalCalendarDate(value, TIME_ZONE) : value;
  return { ...row, license_issue_date: asCalendarDate(row.license_issue_date),
    license_start_date: asCalendarDate(row.license_start_date), license_expiry_date: asCalendarDate(row.license_expiry_date),
    expiry_classification: expiryClassification,
    days_remaining: expiryDay === null ? null : expiryDay - todayDay };
};

const paged = (query) => parsePagination(query);
const pageResult = (rows, page, limit, total) => ({ data: rows, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 } });

const filterExpiry = (rows, filters) => rows.map((row) => presentProvider(row)).filter((row) => {
  if (filters.expiryStatus && row.expiry_classification !== filters.expiryStatus) return false;
  if (filters.verificationStatus && row.verification_status !== filters.verificationStatus) return false;
  if (filters.accountStatus && row.account_status !== filters.accountStatus) return false;
  if (filters.search) {
    const haystack = `${row.first_name || ""} ${row.last_name || ""} ${row.email || ""} ${row.license_number || ""}`.toLowerCase();
    if (!haystack.includes(filters.search.toLowerCase())) return false;
  }
  return true;
});

const listLicenses = async (query) => {
  const { page, limit, offset } = paged(query);
  // Classification is calendar-date based and is shared with Admin dashboard logic.
  const all = await model.providerRows({ filters: query });
  const matches = filterExpiry(all, query);
  return pageResult(matches.slice(offset, offset + limit), page, limit, matches.length);
};

const getLicense = async (id) => {
  const row = await model.getProvider(id);
  if (!row) throw createServiceError("Provider license not found", 404);
  return presentProvider(row);
};

const getSummary = async () => {
  const rows = (await model.providerRows({ filters: {} })).map((r) => presentProvider(r));
  const count = (category) => rows.filter((r) => r.expiry_classification === category).length;
  const consents = await model.recentConsents(5);
  const audits = await model.listAudits(5, 0);
  const preview = rows.filter((r) => ["expired", "expiring_soon", "missing"].includes(r.expiry_classification))
    .sort((a, b) => (a.days_remaining ?? Number.NEGATIVE_INFINITY) - (b.days_remaining ?? Number.NEGATIVE_INFINITY)).slice(0, 10);
  return { counts: { expiring_soon: count("expiring_soon"), verified_credentials: rows.filter((r) => r.verification_status === "verified").length,
    expired: count("expired"), pending_credentials: rows.filter((r) => r.verification_status === "pending").length,
    missing_expiry_date: count("missing") }, count_definitions: { categories_overlap: true,
    credential_counts_use_doctor_verification_status: true, expiry_counts_independent_of_credential_status: true,
    deleted_providers_excluded: true }, recent_consents: consents, expiry_preview: preview, recent_audit_logs: audits };
};

const listExpiry = async (query) => listLicenses({ ...query, expiryStatus: query.expiryStatus || undefined });

const listConsents = async (query) => {
  const { page, limit, offset } = paged(query);
  const [rows, total] = await Promise.all([model.listConsents(query, limit, offset), model.countConsents(query)]);
  return pageResult(rows, page, limit, total);
};
const getConsent = async (id) => {
  const row = await model.getConsent(id);
  if (!row) throw createServiceError("Consent record not found", 404);
  return row;
};
const listAudits = async (query) => {
  const { page, limit, offset } = paged(query);
  const [rows, total] = await Promise.all([model.listAudits(limit, offset), model.countAudits()]);
  return pageResult(rows, page, limit, total);
};
const getAudit = async (id) => {
  const row = await model.getAudit(id);
  if (!row) throw createServiceError("Compliance audit record not found", 404);
  return row;
};

// Call inside the caller's transaction; caller supplies observed event facts, not a client request body.
const writeAuditEvent = async (trx, event) => {
  if (!trx || !Number.isSafeInteger(Number(event?.docId))) throw new TypeError("A transaction and provider ID are required");
  const provider = await trx("doctor as d").join("users as u", "u.id", "d.user_id")
    .select("d.license_number", "d.license_expiry_date", "d.verification_status", "u.status as account_status")
    .where("d.doc_id", event.docId).first();
  if (!provider) throw createServiceError("Provider not found", 404);
  return model.insertAudit(trx, { doc_id: event.docId, actor_user_id: event.actorUserId || null,
    action: event.action, license_number_snapshot: provider.license_number || null,
    previous_state: event.previous, updated_state: event.updated,
    metadata: { ...(event.metadata || {}), license_expiry_date: provider.license_expiry_date || null,
      credential_verification_status: provider.verification_status, account_status: provider.account_status },
    occurred_at: trx.fn.now() });
};

const recordConsentEvent = async (trx, event) => {
  const statuses = ["accepted", "declined", "withdrawn", "revoked"];
  const types = ["telemedicine", "terms", "privacy", "consultation"];
  if (!trx) throw new TypeError("A transaction is required");
  if (!Number.isSafeInteger(Number(event?.patient_id)) || Number(event.patient_id) <= 0) throw createServiceError("Valid patient_id is required", 400);
  if (!types.includes(event.consent_type)) throw createServiceError("Invalid consent_type", 400);
  if (!statuses.includes(event.consent_status)) throw createServiceError("Invalid consent_status", 400);
  if (!event.event_at || Number.isNaN(new Date(event.event_at).getTime())) throw createServiceError("Actual event_at is required", 400);
  if (!String(event.purpose || "").trim() || !String(event.source || "").trim()) throw createServiceError("purpose and source are required", 400);
  if (String(event.source).trim().length > 100) throw createServiceError("source must be 100 characters or fewer", 400);
  if (event.device_info !== undefined && event.device_info !== null && (typeof event.device_info !== "object" || Array.isArray(event.device_info))) throw createServiceError("device_info must be an object", 400);
  for (const [field, value] of [["doc_id", event.doc_id], ["appointment_id", event.appointment_id]]) {
    if (value !== undefined && value !== null && (!Number.isSafeInteger(Number(value)) || Number(value) <= 0)) {
      throw createServiceError(`${field} must be a positive integer`, 400);
    }
  }
  if (event.appointment_id) {
    const appointment = await trx("appointments").select("patient_id", "doc_id").where("id", event.appointment_id).first();
    if (!appointment || Number(appointment.patient_id) !== Number(event.patient_id) ||
      (event.doc_id && Number(appointment.doc_id) !== Number(event.doc_id))) {
      throw createServiceError("Appointment must match the consent patient and provider", 400);
    }
  }
  return model.insertConsent(trx, { patient_id: Number(event.patient_id), doc_id: event.doc_id || null,
    appointment_id: event.appointment_id || null, consent_type: event.consent_type,
    consultation_type: event.consultation_type || null, consent_status: event.consent_status,
    event_at: new Date(event.event_at), purpose: String(event.purpose).trim(), device_info: event.device_info || null,
    source: String(event.source).trim() });
};

const suspendExpiredProvider = async (id, actorUserId) => {
  if (!Number.isSafeInteger(actorUserId) || actorUserId <= 0) throw createServiceError("Authenticated Admin actor is required", 401);
  return providersService.updateProviderStatus(id, { action: "suspend" }, { actorUserId,
    writeAuditEvent: async (trx, event) => {
      const provider = await trx("doctor as d").join("users as u", "u.id", "d.user_id")
        .select("d.license_expiry_date").where({ "d.doc_id": event.docId, "u.is_deleted": false }).first();
      if (!provider) throw createServiceError("Provider not found", 404);
      const classification = classifyLicenseExpiry(provider.license_expiry_date);
      if (event.previous.accountStatus === "suspended") throw createServiceError("Provider is already suspended", 409);
      if (event.previous.accountStatus !== "active") throw createServiceError("Only active providers can be suspended by Compliance", 409);
      if (classification !== "expired") throw createServiceError("Only providers with expired licenses can be suspended", classification === "missing" ? 422 : 409);
      await writeAuditEvent(trx, { ...event, action: "license_expired_provider_suspended" });
    } });
};

const createRenewalReminder = async (id, actorUserId) => {
  return db.transaction(async (trx) => {
    const identity = await trx("doctor").select("user_id").where("doc_id", id).first();
    if (!identity) throw createServiceError("Provider not found", 404);
    const lockedUser = await trx("users").select("id", "status", "is_deleted").where("id", identity.user_id).forUpdate().first();
    if (!lockedUser || lockedUser.is_deleted) throw createServiceError("Provider not found", 404);
    const provider = await trx("doctor as d").join("users as u", "u.id", "d.user_id")
      .select("d.doc_id", "d.license_number", "d.license_expiry_date", "d.verification_status", "u.id as user_id", "u.status", "u.is_deleted")
      .where("d.doc_id", id).forUpdate("d").first();
    if (!provider || provider.is_deleted) throw createServiceError("Provider not found", 404);
    const classification = classifyLicenseExpiry(provider.license_expiry_date);
    if (!["expired", "expiring_soon"].includes(classification)) throw createServiceError("Renewal reminders require an expired or expiring-soon license", 409);
    const duplicate = await trx("compliance_audit_logs").where({ doc_id: id, action: "license_renewal_reminder_created" })
      .where("occurred_at", ">", trx.raw("now() - interval '30 days'")).first();
    if (duplicate) throw createServiceError("A renewal reminder was already created within the last 30 days", 409);
    const expiryText = provider.license_expiry_date ? String(provider.license_expiry_date).slice(0, 10) : "unavailable";
    const [notification] = await trx("notifications").insert({ user_id: provider.user_id, type: "system",
      title: "Medical license renewal reminder", message: `Your medical license (${provider.license_number || "number unavailable"}) expires on ${expiryText}. Please update your license documents.`, unread: true }).returning(["id", "created_at"]);
    await writeAuditEvent(trx, { docId: id, actorUserId, action: "license_renewal_reminder_created",
      previous: { accountStatus: provider.status, verificationStatus: provider.verification_status },
      updated: { accountStatus: provider.status, verificationStatus: provider.verification_status },
      metadata: { notification_id: notification.id, notification_record_created: true, delivered: false,
        duplicate_policy: "one renewal reminder per provider per rolling 30 days" } });
    return { provider_id: Number(id), notification_id: notification.id, created_at: notification.created_at, delivered: false };
  });
};

module.exports = { getSummary, listLicenses, getLicense, listExpiry, listConsents, getConsent, listAudits, getAudit,
  suspendExpiredProvider, createRenewalReminder, recordConsentEvent, writeAuditEvent, presentProvider, EXPIRING_SOON_DAYS };
