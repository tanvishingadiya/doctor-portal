const test = require("node:test");
const assert = require("node:assert/strict");
const db = require("../knex_db/db");

test("allergy edits are scoped, preserve details and refresh both patient reads", async t => {
  const trx = await db.transaction();
  t.after(async () => { await trx.rollback(); await db.destroy(); });
  await trx.raw(`
    CREATE TEMP TABLE doctor (doc_id int, user_id int);
    CREATE TEMP TABLE users (id int, first_name text, last_name text, state text, is_deleted boolean, email text, phone text, country text);
    CREATE TEMP TABLE patient AS SELECT * FROM public.patient WITH NO DATA;
    CREATE TEMP TABLE patient_allergies (id serial PRIMARY KEY, patient_id int, allergen text, severity text, UNIQUE(patient_id, allergen));
    CREATE TEMP TABLE patient_conditions (patient_id int, name text);
    INSERT INTO pg_temp.doctor VALUES (1, 10), (2, 20);
    INSERT INTO pg_temp.users (id, is_deleted) VALUES (3, false);
    INSERT INTO pg_temp.patient (patient_id, user_id, assigned_doctor_id) VALUES (4, 3, 1);
    INSERT INTO pg_temp.patient_allergies (patient_id, allergen, severity) VALUES (4, 'Milk', 'Severe');
  `);
  require.cache[require.resolve("../knex_db/db")].exports = trx;
  const { updateAllergies } = require("../api/doctor/patients/patient.model");
  const service = require("../api/doctor/patients/patient.service");
  assert.equal(await updateAllergies(20, 4, ["Milk"], []), null);
  assert.equal(await updateAllergies(10, 4, [], []), false);
  const saved = await updateAllergies(10, 4, ["Milk"], [
    { previous: "Milk", name: "Dairy" }, { previous: null, name: "Egg" },
  ]);
  assert.deepEqual(saved, ["Dairy", "Egg"]);
  assert.equal((await trx("patient_allergies").where({ allergen: "Dairy" }).first()).severity, "Severe");
  assert.deepEqual((await service.getPatient(10, 4)).allergies, saved);
  const list = allergy => service.listPatients(10, { page: 1, limit: 8, allergy });
  assert.deepEqual((await list("allergies")).patients[0].allergies, saved);
  assert.deepEqual(await updateAllergies(10, 4, saved, []), []);
  assert.deepEqual((await list("none")).patients[0].allergies, []);
});
