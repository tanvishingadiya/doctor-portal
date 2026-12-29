exports.up = async function (knex) {
  await knex.schema.alterTable("users", (table) => {
    table.boolean("is_email_verified").notNullable().defaultTo(false);
    table.boolean("is_2fa_enabled").notNullable().defaultTo(false);
    table.string("country", 100).nullable();
    table.string("state", 100).nullable();
  });
};

exports.down = async function (knex) {
  await knex.schema.alterTable("users", (table) => {
    table.dropColumn("is_email_verified");
    table.dropColumn("is_2fa_enabled");
    table.dropColumn("country");
    table.dropColumn("state");
  });
};