const db = require("../../../knex_db/db");
const { applyExpiringSoonFilter } = require("../../../utils/licenseExpiry");

const LOCAL_DATE_SQL = "(?? AT TIME ZONE 'Asia/Kolkata')::date";

const countResult = async (query) => {
  const row = await query.first();
  return Number(row?.count || 0);
};

const getSummary = async () => {
  const [totalProviders, activeProviders, totalPatients, todaysAppointments] =
    await Promise.all([
      countResult(
        db("doctor")
          .join("users", "doctor.user_id", "users.id")
          .where("users.is_deleted", false)
          .count("doctor.doc_id as count")
      ),
      countResult(
        db("doctor")
          .join("users", "doctor.user_id", "users.id")
          .where("users.is_deleted", false)
          .andWhere("users.status", "active")
          .count("doctor.doc_id as count")
      ),
      countResult(
        db("patient")
          .join("users", "patient.user_id", "users.id")
          .where("users.is_deleted", false)
          .count("patient.patient_id as count")
      ),
      countResult(
        db("appointments")
          .whereRaw(`${LOCAL_DATE_SQL} = (now() AT TIME ZONE 'Asia/Kolkata')::date`, ["scheduled_at"])
          .whereRaw("LOWER(status) <> 'cancelled'")
          .count("id as count")
      ),
    ]);

  return { totalProviders, activeProviders, totalPatients, todaysAppointments };
};

const getRegistrations = async (from, to) =>
  db("users")
    .join("roles", "users.role_id", "roles.id")
    .select(db.raw(`${LOCAL_DATE_SQL}::text as date`, ["users.created_at"]))
    .select(db.raw("LOWER(roles.name) as role"))
    .count("users.id as count")
    .where("users.is_deleted", false)
    .whereRaw(`${LOCAL_DATE_SQL} between ?::date and ?::date`, ["users.created_at", from, to])
    .whereRaw("LOWER(roles.name) IN ('doctor', 'patient')")
    .groupByRaw(`${LOCAL_DATE_SQL}, LOWER(roles.name)`, ["users.created_at"])
    .orderBy("date");

const getConsultations = async (from, to) =>
  db("appointments")
    .select(db.raw(`${LOCAL_DATE_SQL}::text as date`, ["start_time"]))
    .select(
      db.raw(
        `CASE
          WHEN LOWER(TRIM(consultation_type)) IN ('audio', 'voice') THEN 'audio'
          WHEN LOWER(TRIM(consultation_type)) IN ('video', 'video call') THEN 'video'
          WHEN LOWER(TRIM(consultation_type)) IN ('chat', 'text') THEN 'chat'
          ELSE 'other'
        END as type`
      )
    )
    .count("id as count")
    .whereRaw("LOWER(status) = 'completed'")
    .whereNotNull("start_time")
    .whereRaw(`${LOCAL_DATE_SQL} between ?::date and ?::date`, ["start_time", from, to])
    .groupByRaw(`${LOCAL_DATE_SQL}, type`, ["start_time"])
    .orderBy("date");

const getAppointmentTrends = async (from, to) =>
  db("appointments")
    .select(db.raw(`${LOCAL_DATE_SQL}::text as date`, ["scheduled_at"]))
    .select(db.raw("LOWER(status) as status"))
    .count("id as count")
    .whereNotNull("scheduled_at")
    .whereRaw(`${LOCAL_DATE_SQL} between ?::date and ?::date`, ["scheduled_at", from, to])
    .groupByRaw(`${LOCAL_DATE_SQL}, LOWER(status)`, ["scheduled_at"])
    .orderBy("date");

const getPendingProviderVerification = () =>
  countResult(
    db("doctor")
      .join("users", "doctor.user_id", "users.id")
      .where("users.is_deleted", false)
        .andWhere("doctor.verification_status", "pending")
      .count("doctor.doc_id as count")
  );

const getSuspendedAccounts = () =>
  countResult(
    db("users")
      .where({ is_deleted: false, status: "suspended" })
      .count("id as count")
  );

const getLicenseExpiryAlerts = () =>
  countResult(
    applyExpiringSoonFilter(
      db("doctor")
        .join("users", "doctor.user_id", "users.id")
        .where("users.is_deleted", false),
      "doctor.license_expiry_date"
    )
      .count("doctor.doc_id as count")
  );

module.exports = {
  getSummary,
  getRegistrations,
  getConsultations,
  getAppointmentTrends,
  getPendingProviderVerification,
  getSuspendedAccounts,
  getLicenseExpiryAlerts,
};
