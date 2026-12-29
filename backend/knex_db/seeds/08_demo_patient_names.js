const { demoPatientName } = require("../demoPatientNames");

exports.seed = async (knex) => {
  const host = knex.client.config.connection?.host;
  if (!["localhost", "127.0.0.1", "::1"].includes(host)) {
    throw new Error("Demo name updates require a local database.");
  }
  await knex.transaction(async (trx) => {
    const patients = await trx("patient as p")
      .join("users as u", "u.id", "p.user_id")
      .join("roles as r", "r.id", "u.role_id")
      .where({ "r.name": "Patient", "u.is_deleted": false })
      .whereRaw("u.email ~ ?", ["^patient[0-9]{4}@telemedicine[.]example[.]test$"])
      .select("u.id", "u.email", "u.first_name", "u.last_name", "p.patient_id");
    const updates = patients.flatMap((patient) => {
      const index = Number(patient.email.slice(7, 11));
      if (index < 1 || index > 1000) return [];
      const name = demoPatientName(index);
      return patient.first_name === name.first_name && patient.last_name === name.last_name ? [] : [{ ...patient, old_name: `${patient.first_name} ${patient.last_name}`, ...name }];
    });

    // Refresh generated insurance holder names only when they still match the old name.
    for (let offset = 0; offset < updates.length; offset += 200) {
      const batch = updates.slice(offset, offset + 200);
      const values = batch.map(() => "(?::int, ?::text, ?::text, ?::text)").join(", ");
      // Use the existing name from the database to avoid changing custom holder details.
      await trx.raw(`UPDATE patient_insurance AS i SET policy_holder = v.new_name
        FROM (VALUES ${values}) AS v(patient_id, suffix, old_name, new_name)
        WHERE i.patient_id = v.patient_id AND i.insurance_number = 'DEMO-INS-' || v.suffix AND i.policy_holder = v.old_name`,
      batch.flatMap((row) => [row.patient_id, row.email.slice(7, 11), row.old_name, `${row.first_name} ${row.last_name}`]));
      await trx.raw(`UPDATE users AS u SET first_name = v.first_name, last_name = v.last_name, updated_at = NOW()
        FROM (VALUES ${values}) AS v(id, first_name, last_name, unused)
        WHERE u.id = v.id`, batch.flatMap((row) => [row.id, row.first_name, row.last_name, ""]));
    }
    console.log(`Demo patient names updated: ${updates.length} of ${patients.length}.`);
  });
};
