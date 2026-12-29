/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
  return knex.schema.createTable("community_reactions", (table) => {
    table.increments("id").primary();
    table
      .integer("user_id")
      .unsigned()
      .notNullable()
      .references("id")
      .inTable("users")
      .onDelete("CASCADE");
    table.string("target_type", 30).notNullable(); // 'post' | 'comment'
    table.integer("target_id").unsigned().notNullable();
    table.string("reaction_type", 30).notNullable(); // 'like' | 'upvote' | 'save'
    table
      .timestamp("created_at", { useTz: true })
      .notNullable()
      .defaultTo(knex.fn.now());

    table.unique(["user_id", "target_type", "target_id", "reaction_type"]);
    table.index(["target_type", "target_id"]);
    table.index(["user_id"]);
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
  return knex.schema.dropTableIfExists("community_reactions");
};