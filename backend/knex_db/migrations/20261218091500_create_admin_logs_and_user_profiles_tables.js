exports.up = async function (knex) {
  if (!(await knex.schema.hasTable("admin_audit_logs"))) {
    await knex.schema.createTable("admin_audit_logs", (table) => {
      table.increments("id").primary();
      table
        .integer("admin_id")
        .unsigned()
        .nullable()
        .references("id")
        .inTable("users")
        .onDelete("SET NULL");
      table.string("action", 150).notNullable();
      table.string("category", 60).notNullable(); // 'Admin Action' | 'Provider Action' | 'Billing Action' | 'Suspension'
      table.string("target_type", 60).nullable();
      table.integer("target_id").unsigned().nullable();
      table.string("ip_address", 64).nullable();
      table.string("platform", 40).notNullable().defaultTo("Web");
      table.jsonb("details").notNullable().defaultTo("{}");
      table
        .timestamp("created_at", { useTz: true })
        .notNullable()
        .defaultTo(knex.fn.now());

      table.index(["category", "created_at"], "idx_admin_audit_logs_cat_created");
      table.index(["admin_id", "created_at"], "idx_admin_audit_logs_admin_created");
    });
  }

  if (!(await knex.schema.hasTable("admin_user_profiles"))) {
    await knex.schema.createTable("admin_user_profiles", (table) => {
      table.increments("id").primary();
      table
        .integer("admin_id")
        .unsigned()
        .notNullable()
        .unique()
        .references("admin_id")
        .inTable("admin")
        .onDelete("CASCADE");
      table.string("admin_role", 80).notNullable().defaultTo("Compliance Admin");
      table.jsonb("permissions").notNullable().defaultTo(
        JSON.stringify({
          providerManagement: true,
          patientManagement: true,
          complianceModule: false,
          billingPayments: false,
          auditLogs: false,
          supportTickets: false,
        })
      );
      table.text("note").nullable();
      table.string("gender", 30).nullable();
      table.string("city", 100).nullable();
      table.string("avatar_url", 500).nullable();
      table.timestamp("last_active_at", { useTz: true }).nullable();
      table
        .timestamp("created_at", { useTz: true })
        .notNullable()
        .defaultTo(knex.fn.now());
      table
        .timestamp("updated_at", { useTz: true })
        .notNullable()
        .defaultTo(knex.fn.now());
    });
  }
};

exports.down = async function (knex) {
  await knex.schema.dropTableIfExists("admin_user_profiles");
  await knex.schema.dropTableIfExists("admin_audit_logs");
};
