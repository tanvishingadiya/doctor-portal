/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
  return knex.schema.createTable("community_posts", (table) => {
    table.increments("id").primary();
    table
      .integer("author_id")
      .unsigned()
      .notNullable()
      .references("id")
      .inTable("users")
      .onDelete("CASCADE");
    table
      .integer("category_id")
      .unsigned()
      .nullable()
      .references("id")
      .inTable("community_categories")
      .onDelete("SET NULL");
    table
      .integer("group_id")
      .unsigned()
      .nullable()
      .references("id")
      .inTable("community_groups")
      .onDelete("SET NULL");
    table.string("title", 255).nullable();
    table.text("body").notNullable();
    table.string("image_url", 1024).nullable();
    table.string("image_key", 512).nullable();
    table.timestamp("deleted_at", { useTz: true }).nullable().defaultTo(null);
    table.timestamps(true, true);

    table.index(["author_id"]);
    table.index(["category_id"]);
    table.index(["group_id"]);
    table.index(["created_at"]);
    table.index(["deleted_at"]);
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
  return knex.schema.dropTableIfExists("community_posts");
};