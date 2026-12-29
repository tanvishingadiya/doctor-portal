const { rank } = require("../demoPatientMix");
const locations = [
  ["Ahmedabad", "Gujarat", "380015"],
  ["Pune", "Maharashtra", "411001"],
  ["Jaipur", "Rajasthan", "302001"],
  ["Bengaluru", "Karnataka", "560001"],
  ["Surat", "Gujarat", "395007"],
  ["Indore", "Madhya Pradesh", "452001"],
];
const names = ["Nisha", "Kiran", "Manish", "Pooja", "Rohan", "Anjali", "Vikram"];
const streets = ["Lotus Gardens", "Orchid Court", "Maple Heights", "Sunrise Park", "Rose Avenue"];

exports.seed = async function (knex) {
  return knex.transaction(async trx => {
    const demo = trx("patient as p")
      .join("users as u", "u.id", "p.user_id")
      .join("roles as r", "r.id", "u.role_id")
      .where({ "r.name": "Patient", "u.is_deleted": false })
      .whereRaw("u.email ~ ?", ["^patient[0-9]{4}@telemedicine[.]example[.]test$"]);

    // Existing demo contacts can still be missing age or gender.
    const profiles = await demo.clone()
      .whereRaw("(p.date_of_birth IS NULL OR NULLIF(trim(p.gender), '') IS NULL)")
      .select("p.patient_id", "u.email", "u.first_name").forUpdate("p");
    const femaleNames = new Set(["Aditi", "Anaya", "Diya", "Kavya", "Mira", "Riya", "Sana", "Zoya", "Meera"]);
    for (const profile of profiles) {
      const index = Number(profile.email.slice(7, 11));
      // Spread children, adults and seniors across each doctor's roster.
      const rank = (index * 137) % 1000;
      const age = rank < 180 ? 1 + rank % 17
        : rank < 800 ? 18 + rank % 42 : 60 + rank % 31;
      await trx("patient").where({ patient_id: profile.patient_id }).update({
        date_of_birth: trx.raw("COALESCE(date_of_birth, (CURRENT_DATE - make_interval(years => ?::int, days => ?::int))::date)",
          [age, (index * 71) % 365]),
        gender: trx.raw("CASE WHEN NULLIF(trim(gender), '') IS NULL THEN ? ELSE gender END",
          [femaleNames.has(profile.first_name) ? "female" : "male"]),
      });
    }
    console.log("Demo demographics added:", profiles.length);

    // Refresh only addresses matching the original generated address exactly.
    const existing = await demo.clone().whereNotNull("p.full_address")
      .select("p.patient_id", "u.email").forUpdate("p");
    for (const patient of existing) {
      const index = Number(patient.email.slice(7, 11));
      const original = locations[index % locations.length];
      const replacement = locations[rank("location", patient.email) % locations.length];
      if (original === replacement) continue;
      const address = ([city, state, zip]) => ({
        full_address: (100 + index) + ", " + streets[index % streets.length] + ", " + city,
        location_state: state, zipcode: zip,
      });
      await trx("patient").where({ patient_id: patient.patient_id, ...address(original) })
        .update(address(replacement));
    }

    const patients = await demo.clone()
      .whereNull("p.full_address").whereNull("p.location_state").whereNull("p.zipcode")
      .whereNull("p.emergency_contact_name").whereNull("p.emergency_contact_number")
      .whereNotExists(trx("patient_insurance as i").whereRaw("i.patient_id = p.patient_id"))
      .select("p.patient_id", "p.has_insurance", "u.email", "u.first_name", "u.last_name")
      .forUpdate("p");

    const policies = [];
    for (const patient of patients) {
      const suffix = patient.email.slice(7, 11);
      const index = Number(suffix);
      const [city, state, zip] = locations[rank("location", patient.email) % locations.length];
      const covered = patient.has_insurance || index % 4 !== 0;
      const contact = names[index % names.length];
      await trx("patient").where({ patient_id: patient.patient_id }).update({
        full_address: (100 + index) + ", " + streets[index % streets.length] + ", " + city,
        location_state: state,
        zipcode: zip,
        emergency_contact_name: [contact === patient.first_name ? names[(index + 1) % names.length] : contact,
          patient.last_name].filter(Boolean).join(" "),
        emergency_contact_number: "155503" + suffix,
        has_insurance: covered,
      });
      if (covered) policies.push({
        patient_id: patient.patient_id,
        policy_holder: [patient.first_name, patient.last_name].filter(Boolean).join(" "),
        insurance_number: "DEMO-INS-" + suffix,
        coverage_type: index % 2 ? "Individual" : "Family",
        valid_from: trx.raw("CURRENT_DATE - 90"),
        valid_until: trx.raw("CURRENT_DATE + 275"),
      });
    }
    if (policies.length) await trx("patient_insurance").insert(policies);
    console.log("Demo contacts added:", patients.length, "Policies added:", policies.length);
  });
};
