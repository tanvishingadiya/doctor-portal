exports.seed = async function (knex) {
  await knex("roles")
    .insert([
      { id: 1, name: "Admin" },
      { id: 2, name: "Doctor" },
      { id: 3, name: "Patient" },
      { id: 4, name: "Support" },
    ])
    .onConflict("id")
    .ignore();
};
