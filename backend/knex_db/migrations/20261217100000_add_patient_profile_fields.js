exports.up = async function (knex) {
  const fields = {
    profile_picture: (table) => table.text("profile_picture").nullable(),
    date_of_birth: (table) => table.date("date_of_birth").nullable(),
    gender: (table) => table.string("gender", 30).nullable(),
    blood_group: (table) => table.string("blood_group", 5).nullable(),
    emergency_contact_number: (table) => table.string("emergency_contact_number", 30).nullable(),
    emergency_contact_name: (table) => table.string("emergency_contact_name", 255).nullable(),
    full_address: (table) => table.text("full_address").nullable(),
    zipcode: (table) => table.string("zipcode", 20).nullable(),
    location_state: (table) => table.string("location_state", 100).nullable(),
    has_insurance: (table) => table.boolean("has_insurance").notNullable().defaultTo(false),
    service_key: (table) => table.string("service_key", 255).nullable(),
  };

  for (const [column, addColumn] of Object.entries(fields)) {
    if (!(await knex.schema.hasColumn("patient", column))) {
      await knex.schema.alterTable("patient", addColumn);
    }
  }
};

exports.down = async function (knex) {
  const columns = [
    "service_key", "has_insurance", "location_state", "zipcode", "full_address",
    "emergency_contact_name", "emergency_contact_number", "blood_group", "gender",
    "date_of_birth", "profile_picture",
  ];
  for (const column of columns) {
    if (await knex.schema.hasColumn("patient", column)) {
      await knex.schema.alterTable("patient", (table) => table.dropColumn(column));
    }
  }
};
