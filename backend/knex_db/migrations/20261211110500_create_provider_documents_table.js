exports.up = async function (knex) {
  await knex.schema.createTable("provider_documents", (table) => {
    table.increments("id").primary();
    table
      .integer("doc_id")
      .unsigned()
      .notNullable()
      .references("doc_id")
      .inTable("doctor")
      .onDelete("CASCADE");

    table.string("document_type", 100).notNullable();
    table.text("file_path").notNullable();
    table.string("review_status", 30).notNullable().defaultTo("pending");
    table.text("rejection_reason").nullable();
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

    table.index(["doc_id"], "idx_provider_documents_doc_id");
    table.index(["review_status"], "idx_provider_documents_review_status");
  });
};

exports.down = async function (knex) {
  await knex.schema.dropTableIfExists("provider_documents");
};
