const db = require("../../../knex_db/db");

let profileColumnsPromise;
const getProfileColumns = () => {
  if (!profileColumnsPromise) {
    profileColumnsPromise = db.schema.hasTable("doctor_profiles").then((exists) =>
      exists
        ? db("doctor_profiles").columnInfo().then((columns) => new Set(Object.keys(columns)))
        : new Set()
    );
  }
  return profileColumnsPromise;
};

const selected = (columns, modernName, legacyExpression, alias, fallback = "NULL") => {
  if (columns.has(modernName)) return db.raw(`p.${modernName} AS ??`, [alias]);
  return db.raw(`${columns.size ? legacyExpression || fallback : fallback} AS ??`, [alias]);
};

const doctorQuery = (columns) => {
  const query = db("doctor as d")
    .join("users as u", "d.user_id", "u.id")
    .join("roles as r", "u.role_id", "r.id")
    .whereRaw("LOWER(r.name) = ?", ["doctor"])
    .where("u.is_deleted", false)
    .where("u.status", "active")
    .where("u.is_verified", true)
    .where("u.is_email_verified", true);
  if (columns.size) query.leftJoin("doctor_profiles as p", "d.doc_id", "p.doctor_id");
  return query;
};

const profileSelects = (columns) => [
  "d.doc_id as id",
  "u.first_name",
  "u.last_name",
  selected(columns, "specialty", "COALESCE(NULLIF(p.specialties->>0, ''), 'General Physician')", "specialty", "'General Physician'::text"),
  selected(columns, "experience_years", "COALESCE(p.years_of_experience, 0)", "experience_years", "0::integer"),
  selected(columns, "consultation_fee", "COALESCE(p.consultation_fees, 0)", "consultation_fee", "0::numeric"),
  selected(columns, "location", "COALESCE(NULLIF(p.address, ''), '')", "location", "''::text"),
  selected(columns, "languages", "COALESCE(p.languages, '[]'::jsonb)", "languages", "'[]'::jsonb"),
  selected(columns, "consultation_types", "'[\"video\"]'::jsonb", "consultation_types", "'[\"video\"]'::jsonb"),
  selected(columns, "availability_status", "'offline'::text", "availability_status"),
  selected(columns, "rating", "0::numeric", "rating"),
  selected(columns, "review_count", "0::integer", "review_count"),
];

const getDoctors = async (filters = {}) => {
  const columns = await getProfileColumns();
  const query = doctorQuery(columns).select(...profileSelects(columns));

  if (filters.search) {
    const pattern = `%${filters.search}%`;
    query.andWhere(function () {
      this.whereILike("u.first_name", pattern)
        .orWhereILike("u.last_name", pattern)
        .orWhereRaw("CONCAT(u.first_name, ' ', u.last_name) ILIKE ?", [pattern]);
      if (columns.has("specialty")) this.orWhereILike("p.specialty", pattern);
      else if (columns.size) this.orWhereRaw("p.specialties::text ILIKE ?", [pattern]);
      if (columns.has("symptoms")) this.orWhereRaw("p.symptoms::text ILIKE ?", [pattern]);
    });
  }

  if (filters.availability && columns.has("availability_status")) {
    query.where("p.availability_status", filters.availability.toLowerCase());
  }
  if (filters.location) {
    if (columns.has("location")) query.whereILike("p.location", `%${filters.location}%`);
    else if (columns.size) query.whereILike("p.address", `%${filters.location}%`);
  }
  if (filters.specialty) {
    if (columns.has("specialty")) query.whereILike("p.specialty", `%${filters.specialty}%`);
    else if (columns.size) query.whereRaw("p.specialties::text ILIKE ?", [`%${filters.specialty}%`]);
  }
  if (filters.language && columns.has("languages")) {
    query.whereRaw("p.languages @> ?::jsonb", [JSON.stringify([filters.language])]);
  }
  if (filters.consultation) {
    if (columns.has("consultation_types")) {
      query.whereRaw("p.consultation_types @> ?::jsonb", [JSON.stringify([filters.consultation])]);
    } else {
      query.whereRaw("'video' ILIKE ?", [`%${filters.consultation}%`]);
    }
  }
  const feeExpression = columns.has("consultation_fee")
    ? "p.consultation_fee"
    : columns.size ? "COALESCE(p.consultation_fees, 0)" : "0::numeric";
  if (filters.minFee != null) query.whereRaw(`${feeExpression} >= ?`, [filters.minFee]);
  if (filters.maxFee != null) query.whereRaw(`${feeExpression} <= ?`, [filters.maxFee]);
  if (filters.rating != null && columns.has("rating")) query.where("p.rating", ">=", filters.rating);

  if (columns.has("availability_status")) {
    query.orderByRaw("CASE WHEN p.availability_status = 'online' THEN 0 ELSE 1 END");
  }
  return query.orderBy("d.doc_id", "asc");
};

const getDoctorById = async (doctorId) => {
  const columns = await getProfileColumns();
  const details = [
    ...profileSelects(columns),
    selected(columns, "education", "p.qualifications", "education"),
    selected(columns, "hospital", "p.clinic_name", "hospital"),
    selected(columns, "about", "p.bio", "about"),
    selected(columns, "expertise", "COALESCE(p.specialties, '[]'::jsonb)", "expertise", "'[]'::jsonb"),
    selected(columns, "treatment_focus", null, "treatment_focus", "'[]'::jsonb"),
  ];
  const doctor = await doctorQuery(columns).where("d.doc_id", doctorId).select(...details).first();
  if (!doctor) return null;

  const services = await db.schema.hasTable("doctor_services")
    ? await db("doctor_services")
      .where("doctor_id", doctorId)
      .select("id", "title", "description", "items")
      .orderBy("id", "asc")
    : [];

  let availability = [];
  if (await db.schema.hasTable("doctor_schedule_rules")) {
    const rows = await db("doctor_schedule_rules")
      .where({ doctor_id: doctorId, kind: "recurring_availability" })
      .select("weekdays", "start_time", "end_time")
      .orderBy("start_time", "asc");
    const dayNames = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
    availability = rows.flatMap((row) => (row.weekdays || []).map((day) => ({
      day_of_week: dayNames[Number(day) - 1] || String(day),
      start_time: row.start_time,
      end_time: row.end_time,
    })));
  } else if (await db.schema.hasTable("doctor_availability")) {
    availability = await db("doctor_availability")
      .where("doctor_id", doctorId)
      .select("day_of_week", "start_time", "end_time")
      .orderBy("day_of_week", "asc");
  }

  return { ...doctor, services, availability };
};

module.exports = { getDoctors, getDoctorById };
