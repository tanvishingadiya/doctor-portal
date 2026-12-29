exports.up = async function (knex) {
  await knex.schema.alterTable("users", (table) => {
    table.boolean("is_deleted").notNullable().defaultTo(false);
    table.timestamp("deleted_at", { useTz: true }).nullable();
  });
};

exports.down = async function (knex) {
  await knex.schema.alterTable("users", (table) => {
    table.dropColumn("deleted_at");
    table.dropColumn("is_deleted");
  });
};