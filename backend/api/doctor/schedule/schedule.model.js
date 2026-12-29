const db = require("../../../knex_db/db");

const findDoctorByUserId = (userId) =>
  db("doctor").select("doc_id").where("user_id", userId).first();

const insertRule = async (doctorId, rule) => {
  const [window] = await db("doctor_schedule_rules")
    .insert({ ...rule, doctor_id: doctorId })
    .returning("*");
  return window;
};

const listRules = (doctorId) =>
  db("doctor_schedule_rules")
    .where("doctor_id", doctorId)
    .orderBy("id")
    .select("*", db.raw("start_date::text AS start_date, end_date::text AS end_date"));


const updateRule = async (doctorId, id, rule) => {
  const [updated] = await db("doctor_schedule_rules")
    .where({ doctor_id: doctorId, id, kind: rule.kind })
    .update(rule)
    .returning(["*", db.raw("start_date::text AS start_date, end_date::text AS end_date")]);
  return updated;
};

const deleteRule = (doctorId, id) =>
  db("doctor_schedule_rules").where({ doctor_id: doctorId, id }).del();

module.exports = { findDoctorByUserId, insertRule, listRules, updateRule, deleteRule };
