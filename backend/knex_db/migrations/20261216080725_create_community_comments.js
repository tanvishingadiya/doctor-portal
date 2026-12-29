/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
  return knex.schema.createTable("community_comments", (table) => {
    table.increments("id").primary();
    table
      .integer("post_id")
      .unsigned()
      .notNullable()
      .references("id")
      .inTable("community_posts")
      .onDelete("CASCADE");
    table
      .integer("author_id")
      .unsigned()
      .notNullable()
      .references("id")
      .inTable("users")
      .onDelete("CASCADE");
    table
      .integer("parent_comment_id")
      .unsigned()
      .nullable()
      .references("id")
      .inTable("community_comments")
      .onDelete("CASCADE");
    table.text("body").notNullable();
    table.string("attachment_url", 1024).nullable();
    table.string("attachment_type", 50).nullable(); // e.g., 'doc', 'img', 'aud'
    table.timestamp("deleted_at", { useTz: true }).nullable().defaultTo(null);
    table.timestamps(true, true);

    table.index(["post_id", "created_at"]);
    table.index(["author_id"]);
    table.index(["parent_comment_id"]);
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
  return knex.schema.dropTableIfExists("community_comments");
};