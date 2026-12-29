/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
  return knex.schema.createTable("community_groups", (table) => {
    table.increments("id").primary();
    table.string("title", 200).notNullable();
    table.string("subtitle", 300).nullable();
    table.text("about").nullable();
    table.jsonb("bullets").notNullable().defaultTo("[]");
    table.string("image_url", 1024).nullable();
    table.string("image_key", 512).nullable();
    table.timestamp("deleted_at", { useTz: true }).nullable().defaultTo(null);
    table.timestamps(true, true);

    table.index(["deleted_at"]);
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
  return knex.schema.dropTableIfExists("community_groups");
};