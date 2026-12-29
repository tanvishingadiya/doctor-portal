const { rank } = require("../demoPatientMix");
const CONDITIONS = ["Hypertension", "Asthma", "Diabetes Type 2", "Thyroid Disorder", "Heart Disease", "Arthritis", "Migraine"];
const ALLERGIES = ["Penicillin", "Dust", "Sulfa Drugs", "Aspirin", "Latex", "Pollen"];
const BATCH_SIZE = 250;

exports.seed = async function (knex) {
  await knex.transaction(async (trx) => {
    const patients = await trx("patient as p")
      .join("users as u", "p.user_id", "u.id")
      .whereRaw("u.email ~ ?", ["^patient[0-9]{4}@telemedicine[.]example[.]test$"])
      .orderBy("p.patient_id")
      .select("p.patient_id", "u.email");
    if (!patients.length) throw new Error("Seed demo users first with npm run seed:demo.");

    const conditionRows = patients.map((patient, index) => ({
      patient_id: patient.patient_id,
      name: CONDITIONS[index % CONDITIONS.length],
    }));
    const allergyRows = [...patients]
      .sort((a, b) => rank("allergy", a.email) - rank("allergy", b.email))
      .filter((_patient, index) => index % 8 < ALLERGIES.length)
      .map((patient, index) => ({
        patient_id: patient.patient_id,
        allergen: ALLERGIES[index % ALLERGIES.length],
        reaction: "Demo record",
        severity: "unknown",
      }));

    const previous = await trx("patient_allergies")
      .whereIn("patient_id", patients.map(row => row.patient_id)).forUpdate();
    const wanted = new Map(allergyRows.map(row => [row.patient_id, row.allergen]));
    const obsolete = previous.filter(row =>
      row.reaction === "Demo record" && row.severity === "unknown" &&
      ALLERGIES.includes(row.allergen) && wanted.get(row.patient_id) !== row.allergen);
    if (obsolete.length) {
      await trx("patient_allergies").whereIn("id", obsolete.map(row => row.id)).del();
    }
    for (let index = 0; index < conditionRows.length; index += BATCH_SIZE) {
      await trx("patient_conditions").insert(conditionRows.slice(index, index + BATCH_SIZE)).onConflict(["patient_id", "name"]).ignore();
    }
    for (let index = 0; index < allergyRows.length; index += BATCH_SIZE) {
      await trx("patient_allergies").insert(allergyRows.slice(index, index + BATCH_SIZE)).onConflict(["patient_id", "allergen"]).ignore();
    }
    console.log(`Seeded demo conditions and allergies for ${patients.length} existing demo patients.`);
  });
};
