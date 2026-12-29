exports.up = async function (knex) {
  await knex.schema.alterTable("users", (table) => {
    table.dropColumn("name");

    table.string("first_name", 100).notNullable();
    table.string("last_name", 100).notNullable();
    table.string("phone", 15).notNullable().unique();
  });
};

exports.down = async function (knex) {
  await knex.schema.alterTable("users", (table) => {
    table.dropColumn("first_name");
    table.dropColumn("last_name");
    table.dropColumn("phone");

    table.string("name", 255).notNullable();
  });
};