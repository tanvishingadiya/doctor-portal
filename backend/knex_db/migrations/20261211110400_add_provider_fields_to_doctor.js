exports.up = async function (knex) {
  await knex.schema.alterTable("doctor", (table) => {
    table.string("verification_status", 30).notNullable().defaultTo("pending");
  });
};

exports.down = async function (knex) {
  await knex.schema.alterTable("doctor", (table) => {
    table.dropColumn("verification_status");
  });
};
