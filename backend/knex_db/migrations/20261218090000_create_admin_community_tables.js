exports.up = async function (knex) {
  if (!(await knex.schema.hasTable("community_blogs"))) {
    await knex.schema.createTable("community_blogs", (table) => {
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
      table.string("title", 255).notNullable();
      table.text("body").notNullable();
      table.string("image_url", 500).nullable();
      table.string("status", 30).notNullable().defaultTo("Pending");
      table.text("rejection_reason").nullable();
      table
        .integer("approved_by")
        .unsigned()
        .nullable()
        .references("id")
        .inTable("users")
        .onDelete("SET NULL");
      table.timestamp("approved_at", { useTz: true }).nullable();
      table.timestamp("deleted_at", { useTz: true }).nullable();
      table
        .timestamp("created_at", { useTz: true })
        .notNullable()
        .defaultTo(knex.fn.now());
      table
        .timestamp("updated_at", { useTz: true })
        .notNullable()
        .defaultTo(knex.fn.now());

      table.index(["status", "created_at"], "idx_community_blogs_status_created");
      table.index(["author_id"], "idx_community_blogs_author");
    });
  }

  if (!(await knex.schema.hasTable("community_reports"))) {
    await knex.schema.createTable("community_reports", (table) => {
      table.increments("id").primary();
      table.string("target_type", 30).notNullable(); // 'post' | 'comment' | 'group' | 'blog'
      table.integer("target_id").unsigned().notNullable();
      table
        .integer("reported_by")
        .unsigned()
        .notNullable()
        .references("id")
        .inTable("users")
        .onDelete("CASCADE");
      table.text("reason").notNullable();
      table.string("status", 30).notNullable().defaultTo("Pending"); // 'Pending' | 'Resolved' | 'Dismissed'
      table.string("action_taken", 50).nullable();
      table
        .integer("reviewed_by")
        .unsigned()
        .nullable()
        .references("id")
        .inTable("users")
        .onDelete("SET NULL");
      table.timestamp("reviewed_at", { useTz: true }).nullable();
      table
        .timestamp("created_at", { useTz: true })
        .notNullable()
        .defaultTo(knex.fn.now());
      table
        .timestamp("updated_at", { useTz: true })
        .notNullable()
        .defaultTo(knex.fn.now());

      table.index(["target_type", "target_id"], "idx_community_reports_target");
      table.index(["status", "created_at"], "idx_community_reports_status");
    });
  }

  if (!(await knex.schema.hasTable("community_warnings"))) {
    await knex.schema.createTable("community_warnings", (table) => {
      table.increments("id").primary();
      table
        .integer("user_id")
        .unsigned()
        .notNullable()
        .references("id")
        .inTable("users")
        .onDelete("CASCADE");
      table
        .integer("report_id")
        .unsigned()
        .nullable()
        .references("id")
        .inTable("community_reports")
        .onDelete("SET NULL");
      table.string("action_type", 30).notNullable(); // 'warn' | 'restrict' | 'ban'
      table.text("reason").notNullable();
      table
        .integer("issued_by")
        .unsigned()
        .nullable()
        .references("id")
        .inTable("users")
        .onDelete("SET NULL");
      table
        .timestamp("created_at", { useTz: true })
        .notNullable()
        .defaultTo(knex.fn.now());

      table.index(["user_id", "created_at"], "idx_community_warnings_user");
    });
  }
};

exports.down = async function (knex) {
  await knex.schema.dropTableIfExists("community_warnings");
  await knex.schema.dropTableIfExists("community_reports");
  await knex.schema.dropTableIfExists("community_blogs");
};
