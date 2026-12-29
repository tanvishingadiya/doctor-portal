// Migration for Insurance & Billing module (insurances, insurance_documents, invoices)
// Note: Payment history is stored in invoices via POST /api/billing/payments (no separate payments table).
exports.up = async function (knex) {
  // 1. Insurances
  await knex.schema.createTable("insurances", (table) => {
    table.increments("id").primary();
    table
      .integer("user_id")
      .unsigned()
      .notNullable()
      .references("id")
      .inTable("users")
      .onDelete("CASCADE");
    table.string("provider_name", 150).notNullable();
    table.string("policy_number", 100).notNullable();
    table.string("policy_holder", 150).notNullable();
    table.string("coverage_type", 100).nullable();
    table.string("status", 30).notNullable().defaultTo("Active");
    table.date("valid_from").nullable();
    table.date("valid_until").nullable();
    table
      .timestamp("created_at", { useTz: true })
      .notNullable()
      .defaultTo(knex.fn.now());
    table
      .timestamp("updated_at", { useTz: true })
      .notNullable()
      .defaultTo(knex.fn.now());

    table.index(["user_id"], "idx_insurances_user_id");
  });

  // 2. Insurance Documents
  await knex.schema.createTable("insurance_documents", (table) => {
    table.increments("id").primary();
    table
      .integer("insurance_id")
      .unsigned()
      .notNullable()
      .references("id")
      .inTable("insurances")
      .onDelete("CASCADE");
    table
      .integer("user_id")
      .unsigned()
      .notNullable()
      .references("id")
      .inTable("users")
      .onDelete("CASCADE");
    table.string("file_name", 255).notNullable();
    table.string("file_path", 500).notNullable();
    table.string("mime_type", 100).nullable().defaultTo("application/pdf");
    table.string("doctor_name", 150).nullable();
    table.text("shared_with").nullable();
    table.string("share_token", 120).nullable();
    table
      .timestamp("uploaded_at", { useTz: true })
      .notNullable()
      .defaultTo(knex.fn.now());
    table
      .timestamp("created_at", { useTz: true })
      .notNullable()
      .defaultTo(knex.fn.now());
    table
      .timestamp("updated_at", { useTz: true })
      .notNullable()
      .defaultTo(knex.fn.now());

    table.index(["insurance_id"], "idx_insurance_documents_insurance_id");
    table.index(["user_id"], "idx_insurance_documents_user_id");
  });

  // 3. Invoices (also stores client payment history fields when paid via POST /api/billing/payments)
  await knex.schema.createTable("invoices", (table) => {
    table.increments("id").primary();
    table
      .integer("user_id")
      .unsigned()
      .notNullable()
      .references("id")
      .inTable("users")
      .onDelete("CASCADE");
    table
      .integer("insurance_id")
      .unsigned()
      .nullable()
      .references("id")
      .inTable("insurances")
      .onDelete("SET NULL");
    table.string("invoice_no", 50).nullable().unique();
    table.string("service", 255).notNullable();
    table.date("billing_date").nullable();
    table.decimal("consultation_fee", 10, 2).notNullable().defaultTo(0);
    table.decimal("additional_charges", 10, 2).notNullable().defaultTo(0);
    table.decimal("total_amount", 10, 2).notNullable().defaultTo(0);
    table.boolean("insurance_applied").notNullable().defaultTo(false);
    table.decimal("covered_amount", 10, 2).notNullable().defaultTo(0);
    table.decimal("final_amount", 10, 2).notNullable().defaultTo(0);
    table.string("status", 30).notNullable().defaultTo("Pending");

    // Payment History fields populated via POST /api/billing/payments
    table.string("receipt_no", 50).nullable().unique();
    table.string("payment_type", 30).nullable();
    table.string("doctor_name", 150).nullable();
    table.string("payment_method", 50).nullable();
    table.date("paid_on").nullable();

    table
      .timestamp("created_at", { useTz: true })
      .notNullable()
      .defaultTo(knex.fn.now());
    table
      .timestamp("updated_at", { useTz: true })
      .notNullable()
      .defaultTo(knex.fn.now());

    table.index(["user_id"], "idx_invoices_user_id");
    table.index(["user_id", "payment_type"], "idx_invoices_user_payment_type");
  });
};

exports.down = async function (knex) {
  await knex.schema.dropTableIfExists("invoices");
  await knex.schema.dropTableIfExists("insurance_documents");
  await knex.schema.dropTableIfExists("insurances");
};
