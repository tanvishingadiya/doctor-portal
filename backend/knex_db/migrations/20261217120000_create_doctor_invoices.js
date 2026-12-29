exports.up = (knex) => knex.schema.createTable("doctor_invoices", (table) => {
  table.increments("id");
  table.integer("doctor_id").notNullable().references("doc_id").inTable("doctor");
  table.integer("patient_id").notNullable().references("patient_id").inTable("patient");
  table.string("invoice_number", 64).notNullable();
  table.string("currency", 3).notNullable();
  table.enu("status", ["pending", "paid", "failed", "refunded"]).notNullable();
  table.enu("consultation_type", ["video", "audio", "chat", "in_person"]).notNullable();
  table.string("consultation_reference", 64).nullable();
  table.timestamp("consultation_at", { useTz: true }).nullable();
  table.integer("consultation_minutes").nullable();
  table.timestamp("issued_at", { useTz: true }).notNullable();

  // Money is stored in minor units. For INR, 100 paise equals one rupee.
  table.integer("fee_minor").notNullable();
  table.integer("discount_minor").notNullable().defaultTo(0);
  table.integer("tax_minor").notNullable().defaultTo(0);
  table.integer("total_minor").notNullable();
  table.integer("net_earnings_minor").nullable();

  table.enu("payment_source", ["self_pay", "insurance", "cash_offline", "online_payment"]).notNullable();
  table.string("payment_method", 40).nullable();
  table.string("transaction_reference", 100).nullable();
  table.timestamp("paid_at", { useTz: true }).nullable();
  table.enu("claim_status", ["in_progress", "approved", "rejected"]).nullable();
  table.enu("payout_status", ["pending", "settled"]).nullable();
  table.timestamp("payout_at", { useTz: true }).nullable();
  table.string("settlement_reference", 100).nullable();

  table.unique(["doctor_id", "invoice_number"]);
  table.index(["doctor_id", "issued_at", "id"]);
  table.check("currency ~ '^[A-Z]{3}$'");
  table.check("fee_minor >= 0 AND discount_minor BETWEEN 0 AND fee_minor AND tax_minor >= 0");
  table.check("total_minor = fee_minor::bigint - discount_minor + tax_minor");
  table.check("net_earnings_minor BETWEEN 0 AND total_minor");
  table.check("consultation_minutes > 0");
  table.check("claim_status IS NULL OR payment_source = 'insurance'");
});

exports.down = (knex) => knex.schema.dropTableIfExists("doctor_invoices");
