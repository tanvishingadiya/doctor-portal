exports.up = async function (knex) {

  await knex.schema.createTable(
    "patient_help_faqs",
    (table) => {

      table.increments("faq_id").primary();

      table.string("category_slug", 100)
        .notNullable();

      table.string("category_name", 150)
        .notNullable();

      table.string("category_description", 255)
        .nullable();

      table.string("question", 500)
        .notNullable();

      table.text("answer")
        .notNullable();

      table.integer("category_order")
        .notNullable()
        .defaultTo(0);

      table.integer("display_order")
        .notNullable()
        .defaultTo(0);

      table.boolean("is_active")
        .notNullable()
        .defaultTo(true);

      table.timestamps(true, true);

      table.unique([
        "category_slug",
        "question"
      ]);

      table.index([
        "category_slug",
        "is_active",
        "display_order"
      ]);

    }
  );

};

exports.down = async function (knex) {

  await knex.schema.dropTableIfExists(
    "patient_help_faqs"
  );

};