const db = require("../../../knex_db/db");
let prescriptionSchemaCache;
let labOrderSchemaCache;

const getPrescriptionSchema = async (connection = db) => {
  if (prescriptionSchemaCache) return prescriptionSchemaCache;
  const [hasDoctorId, hasId] = await Promise.all([
    connection.schema.hasColumn("prescriptions", "doctor_id"),
    connection.schema.hasColumn("prescriptions", "id"),
  ]);
  prescriptionSchemaCache = {
    doctorColumn: hasDoctorId ? "doctor_id" : "doc_id",
    idColumn: hasId ? "id" : "prescription_id",
  };
  return prescriptionSchemaCache;
};

const getLabOrderSchema = async (connection = db) => {
  if (labOrderSchemaCache) return labOrderSchemaCache;
  const [hasDoctorId, hasId, hasOrderedAt] = await Promise.all([
    connection.schema.hasColumn("lab_orders", "doctor_id"),
    connection.schema.hasColumn("lab_orders", "id"),
    connection.schema.hasColumn("lab_orders", "ordered_at"),
  ]);
  labOrderSchemaCache = {
    doctorColumn: hasDoctorId ? "doctor_id" : "doc_id",
    idColumn: hasId ? "id" : "lab_order_id",
    orderColumn: hasOrderedAt ? "ordered_at" : "order_date",
  };
  return labOrderSchemaCache;
};

const getDoctorId = async (userId, connection = db) => connection("doctor as d")
  .join("users as u", "d.user_id", "u.id")
  .where({ "d.user_id": userId, "u.is_deleted": false, "u.status": "active", "u.is_email_verified": true })
  .first("d.doc_id as id");

const patientScope = (connection, patientId, doctorId) => connection("patient as p")
  .where({ "p.patient_id": patientId, "p.assigned_doctor_id": doctorId });

const patientLocation = (connection) => connection.raw("COALESCE(NULLIF(TRIM(p.location_state), ''), u.state) AS state");
const patientAge = (connection) => connection.raw("EXTRACT(YEAR FROM age(CURRENT_DATE, p.date_of_birth))::int AS age");

const getPatient = async (patientId, doctorId, connection = db) => patientScope(connection, patientId, doctorId)
  .join("users as u", "p.user_id", "u.id")
  .first("p.patient_id", "p.user_id", "p.assigned_doctor_id", "u.first_name", "u.last_name", "u.email", "u.phone", patientLocation(connection), patientAge(connection));

const listPatients = async ({ doctorId, search, allergy, page, pageSize }) => {
  const query = db("patient as p")
    .join("users as u", "p.user_id", "u.id")
    .where("p.assigned_doctor_id", doctorId)
    .where({ "u.is_deleted": false, "u.status": "active" });
  if (search) query.where((builder) => {
    builder
      .whereRaw("lower(concat_ws(' ', u.first_name, u.last_name)) LIKE ?", [`%${search.toLowerCase()}%`])
      .orWhereRaw("lower(u.email) LIKE ?", [`%${search.toLowerCase()}%`]);
    const idSearch = search.replace(/^PAT-/i, "").replace(/^0+/, "");
    if (/^\d+$/.test(idSearch)) {
      if (Number.isSafeInteger(Number(idSearch))) builder.orWhere("p.patient_id", Number(idSearch));
      builder.orWhereRaw("cast(p.patient_id as text) LIKE ?", [`%${idSearch}%`]);
    }
  });
  if (allergy === "allergies") query.whereExists(db("patient_allergies as pa").select(db.raw("1")).whereRaw("pa.patient_id = p.patient_id"));
  if (allergy === "none") query.whereNotExists(db("patient_allergies as pa").select(db.raw("1")).whereRaw("pa.patient_id = p.patient_id"));
  const count = await query.clone().clearSelect().countDistinct({ total: "p.patient_id" }).first();
  const patients = await query.clone()
    .select("p.patient_id", "u.first_name", "u.last_name", "u.email", "u.phone", patientLocation(db), patientAge(db))
    .orderBy("p.patient_id", "asc")
    .limit(pageSize).offset((page - 1) * pageSize);
  return { patients, total: Number(count.total) };
};

const listPatientTerms = async (table, patientId) => db(table)
  .where({ patient_id: patientId })
  .select("id", table === "patient_allergies" ? "allergen as name" : "name", ...(table === "patient_allergies" ? ["reaction", "severity"] : []))
  .orderBy(table === "patient_allergies" ? "allergen" : "name");

const listPrescriptions = async (patientId, doctorId) => {
  const schema = await getPrescriptionSchema();
  return db("prescriptions as rx")
    .join("doctor as d", `rx.${schema.doctorColumn}`, "d.doc_id")
    .join("users as du", "d.user_id", "du.id")
    .where({ "rx.patient_id": patientId, [`rx.${schema.doctorColumn}`]: doctorId })
    .select("rx.*", db.raw("concat_ws(' ', du.first_name, du.last_name) as provider"))
    .orderBy("rx.created_at", "desc");
};

const getPrescription = async (prescriptionId, doctorId, connection = db) => {
  const schema = await getPrescriptionSchema(connection);
  return connection("prescriptions as rx")
    .join("patient as p", "rx.patient_id", "p.patient_id")
    .where({ [`rx.${schema.idColumn}`]: prescriptionId, [`rx.${schema.doctorColumn}`]: doctorId, "p.assigned_doctor_id": doctorId })
    .first("rx.*");
};

const listMedications = async ({ patientId, doctorId, prescriptionId }) => {
  const schema = await getPrescriptionSchema();
  const query = db("prescription_medications as pm")
    .join("prescriptions as rx", "pm.prescription_id", "rx.id")
    .where({ [`rx.${schema.doctorColumn}`]: doctorId, "rx.patient_id": patientId });
  if (prescriptionId) query.where(`rx.${schema.idColumn}`, prescriptionId);
  return query.select("pm.*", "rx.id as prescription_id").orderBy("pm.created_at", "desc");
};

const getMedication = async (medicationId, prescriptionId, doctorId) => {
  const schema = await getPrescriptionSchema();
  return db("prescription_medications as pm")
    .join("prescriptions as rx", "pm.prescription_id", "rx.id")
    .where({ "pm.id": medicationId, "pm.prescription_id": prescriptionId, [`rx.${schema.doctorColumn}`]: doctorId })
    .first("pm.*");
};

const getPatientMedication = async (medicationId, patientId, doctorId) => {
  const schema = await getPrescriptionSchema();
  return db("prescription_medications as pm")
    .join("prescriptions as rx", "pm.prescription_id", "rx.id")
    .join("patient as p", "rx.patient_id", "p.patient_id")
    .where({ "pm.id": medicationId, "rx.patient_id": patientId, [`rx.${schema.doctorColumn}`]: doctorId, "p.assigned_doctor_id": doctorId })
    .first("pm.*");
}

const listLabOrders = async (patientId, doctorId) => {
  const schema = await getLabOrderSchema();
  return db("lab_orders")
    .where({ patient_id: patientId, [schema.doctorColumn]: doctorId }).orderBy(schema.orderColumn, "desc");
};

const getLabOrder = async (orderId, doctorId, connection = db) => {
  const schema = await getLabOrderSchema(connection);
  return connection("lab_orders as lo")
    .join("patient as p", "lo.patient_id", "p.patient_id")
    .where({ [`lo.${schema.idColumn}`]: orderId, [`lo.${schema.doctorColumn}`]: doctorId, "p.assigned_doctor_id": doctorId })
    .first("lo.*");
};

const listLabEvents = async (orderId) => db("lab_order_events").where({ lab_order_id: orderId }).orderBy("occurred_at");

module.exports = { db, getDoctorId, getPatient, listPatients, listPatientTerms, getPrescriptionSchema, getLabOrderSchema, listPrescriptions, getPrescription, listMedications, getMedication, getPatientMedication, listLabOrders, getLabOrder, listLabEvents };
