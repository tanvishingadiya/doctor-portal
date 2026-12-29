exports.up = async function (knex) {
  await knex.schema.alterTable("doctor", (table) => {
    table.string("license_type", 100).nullable();
  });
};

exports.down = async function (knex) {
  await knex.schema.alterTable("doctor", (table) => {
    table.dropColumn("license_type");
  });
};
