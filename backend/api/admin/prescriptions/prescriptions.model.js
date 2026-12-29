const db = require("../../../knex_db/db");

const PRESCRIPTION_SELECT_COLUMNS = [
  "prescriptions.prescription_id",
  "prescriptions.id",
  "prescriptions.prescription_code",
  "prescriptions.patient_id",
  "prescriptions.doc_id",
  "prescriptions.appointment_id",
  "prescriptions.diagnosis",
  "prescriptions.prescription_date",
  "prescriptions.expiry_date",
  "prescriptions.status",
  "prescriptions.created_at",
  "prescriptions.updated_at",
  "pu.first_name as patient_first_name",
  "pu.last_name as patient_last_name",
  "pu.email as patient_email",
  "du.first_name as provider_first_name",
  "du.last_name as provider_last_name",
  "du.email as provider_email",
  db.raw(
    "COALESCE(prescriptions.prescription_code, 'RX-' || (20000 + prescriptions.prescription_id)::text) AS rx_code"
  ),
  db.raw(
    "(SELECT COUNT(*)::int FROM prescription_flags pf WHERE pf.prescription_id = prescriptions.prescription_id) AS flag_count"
  ),
  db.raw(
    "(SELECT pf.reason FROM prescription_flags pf WHERE pf.prescription_id = prescriptions.prescription_id ORDER BY pf.created_at DESC LIMIT 1) AS latest_flag_reason"
  ),
  db.raw(
    "COALESCE((SELECT pm.name FROM prescription_medications pm WHERE pm.prescription_id = prescriptions.prescription_id ORDER BY pm.created_at ASC LIMIT 1), (SELECT pi.medicine_name FROM prescription_items pi WHERE pi.prescription_id = prescriptions.prescription_id ORDER BY pi.created_at ASC LIMIT 1), prescriptions.diagnosis) AS medication_summary"
  ),
];

const basePrescriptionQuery = (knexInstance = db) =>
  knexInstance("prescriptions")
    .innerJoin("patient", "prescriptions.patient_id", "patient.patient_id")
    .innerJoin("users as pu", "patient.user_id", "pu.id")
    .innerJoin("doctor", "prescriptions.doc_id", "doctor.doc_id")
    .innerJoin("users as du", "doctor.user_id", "du.id")
    .where("prescriptions.is_deleted", false);

const applyPrescriptionFilters = (query, { status, search }) => {
  if (status) {
    query.whereRaw("LOWER(prescriptions.status) = LOWER(?)", [
      String(status).trim(),
    ]);
  }

  if (search && String(search).trim()) {
    const pattern = `%${String(search).trim()}%`;
    query.andWhere((qb) => {
      qb.whereRaw(
        "COALESCE(prescriptions.prescription_code, 'RX-' || (20000 + prescriptions.prescription_id)::text) ILIKE ?",
        [pattern]
      )
        .orWhereILike("pu.first_name", pattern)
        .orWhereILike("pu.last_name", pattern)
        .orWhereRaw("CONCAT(pu.first_name, ' ', pu.last_name) ILIKE ?", [pattern])
        .orWhereILike("du.first_name", pattern)
        .orWhereILike("du.last_name", pattern)
        .orWhereRaw("CONCAT(du.first_name, ' ', du.last_name) ILIKE ?", [pattern])
        .orWhereILike("prescriptions.diagnosis", pattern);
    });
  }

  return query;
};

const listPrescriptions = async ({ status, search, limit, offset }) => {
  const dataQuery = applyPrescriptionFilters(
    basePrescriptionQuery().select(PRESCRIPTION_SELECT_COLUMNS),
    { status, search }
  )
    .orderBy("prescriptions.prescription_date", "desc")
    .limit(limit)
    .offset(offset);

  const countQuery = applyPrescriptionFilters(
    basePrescriptionQuery().count("prescriptions.prescription_id as total"),
    { status, search }
  ).first();

  const [rows, countResult] = await Promise.all([dataQuery, countQuery]);
  return {
    rows,
    total: Number(countResult?.total || 0),
  };
};

const findPrescriptionById = async (prescriptionId, knexInstance = db) => {
  return basePrescriptionQuery(knexInstance)
    .select(PRESCRIPTION_SELECT_COLUMNS)
    .where("prescriptions.prescription_id", prescriptionId)
    .first();
};

const getMedicationsForPrescription = async (prescriptionId) => {
  const meds = await db("prescription_medications")
    .select("id", "name", "dosage", "frequency", "duration", "route", "instructions")
    .where({ prescription_id: prescriptionId })
    .orderBy("created_at", "asc");

  if (meds.length > 0) return meds;

  const items = await db("prescription_items")
    .select(
      "item_id as id",
      "medicine_name as name",
      "dosage",
      "frequency",
      "duration",
      "instructions"
    )
    .where({ prescription_id: prescriptionId })
    .orderBy("created_at", "asc");

  return items;
};

const getFlagsForPrescription = async (prescriptionId) => {
  return db("prescription_flags as pf")
    .leftJoin("users as u", "pf.flagged_by", "u.id")
    .select(
      "pf.id",
      "pf.prescription_id",
      "pf.reason",
      "pf.flagged_by",
      "u.first_name as flagged_by_first_name",
      "u.last_name as flagged_by_last_name",
      "pf.created_at"
    )
    .where("pf.prescription_id", prescriptionId)
    .orderBy("pf.created_at", "desc");
};

const getProviderPatternStats = async (docId) => {
  const providerCountRow = await db("prescriptions")
    .where("doc_id", docId)
    .andWhere("is_deleted", false)
    .andWhereRaw("prescription_date >= NOW() - INTERVAL '7 days'")
    .count("prescription_id as count")
    .first();

  const avgRow = await db.raw(`
    SELECT COALESCE(AVG(cnt), 0) AS avg_count
    FROM (
      SELECT doc_id, COUNT(*) AS cnt
      FROM prescriptions
      WHERE is_deleted = false
        AND prescription_date >= NOW() - INTERVAL '7 days'
      GROUP BY doc_id
    ) sub
  `);

  const byProvider = Number(providerCountRow?.count || 0);
  const average = Math.round(Number(avgRow?.rows?.[0]?.avg_count || 0));
  const isAboveNormal = average > 0 ? byProvider > average * 1.5 : byProvider > 25;

  return {
    byProvider,
    average,
    status: isAboveNormal ? "Above normal range" : "Within normal range",
  };
};

const createPrescriptionFlag = async ({ prescriptionId, flaggedBy, reason }) => {
  const [flag] = await db("prescription_flags")
    .insert({
      prescription_id: prescriptionId,
      flagged_by: flaggedBy,
      reason,
    })
    .returning("*");

  return flag;
};

module.exports = {
  listPrescriptions,
  findPrescriptionById,
  getMedicationsForPrescription,
  getFlagsForPrescription,
  getProviderPatternStats,
  createPrescriptionFlag,
};
