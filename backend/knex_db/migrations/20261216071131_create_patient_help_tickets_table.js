// -------------------------------------------------------- Create Patient Help Tickets Table -------------------------------------------------------- //

exports.up = async function (knex) {

  await knex.schema.createTable(
    "patient_help_tickets",
    (table) => {

      table.increments("ticket_id").primary();


      // Patient Details
      table.integer("patient_id")
        .notNullable()
        .references("patient_id")
        .inTable("patient")
        .onUpdate("CASCADE")
        .onDelete("RESTRICT");


      // Ticket Details
      table.string("category", 100)
        .notNullable();

      table.text("subject")
        .notNullable();

      table.text("description")
        .notNullable();

      table.string("contact_method", 20)
        .notNullable();


      // Ticket Status
      table.string("status", 30)
        .notNullable()
        .defaultTo("Open");

      table.timestamp("resolved_at", {
        useTz: true
      }).nullable();


      // Timestamps
      table.timestamps(true, true);


      // Indexes
      table.index([
        "patient_id",
        "created_at"
      ]);

      table.index("status");

    }
  );


  // -------------------------------------------------------- Ticket Category Constraint -------------------------------------------------------- //

  await knex.raw(`
    ALTER TABLE patient_help_tickets
    ADD CONSTRAINT patient_help_ticket_category_check
    CHECK (
      category IN (
        'Appointment Issue',
        'Technical Issue',
        'Payment / Billing Issue',
        'Insurance Issue',
        'Records Issue',
        'Other'
      )
    )
  `);


  // -------------------------------------------------------- Contact Method Constraint -------------------------------------------------------- //

  await knex.raw(`
    ALTER TABLE patient_help_tickets
    ADD CONSTRAINT patient_help_contact_method_check
    CHECK (
      contact_method IN (
        'Email',
        'SMS',
        'In-app'
      )
    )
  `);


  // -------------------------------------------------------- Ticket Status Constraint -------------------------------------------------------- //

  await knex.raw(`
    ALTER TABLE patient_help_tickets
    ADD CONSTRAINT patient_help_ticket_status_check
    CHECK (
      status IN (
        'Open',
        'In Progress',
        'Resolved',
        'Closed'
      )
    )
  `);

};


// -------------------------------------------------------- Drop Patient Help Tickets Table -------------------------------------------------------- //

exports.down = async function (knex) {

  await knex.schema.dropTableIfExists(
    "patient_help_tickets"
  );

};