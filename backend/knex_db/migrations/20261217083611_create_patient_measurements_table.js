// -------------------------------------------------------- Create Patient Measurements Table -------------------------------------------------------- //

exports.up = async function (knex) {
    await knex.schema.createTable("patient_measurements", (table) => {

        // Primary Key
        table.increments("measurement_id").primary();

        // Patient Reference
        table.integer("patient_id")
            .notNullable()
            .references("patient_id")
            .inTable("patient")
            .onUpdate("CASCADE")
            .onDelete("RESTRICT");

        // Measurement Details
        table.string("measurement_type", 100).notNullable();
        table.string("unit", 30).notNullable();

        table.decimal("value", 10, 3).notNullable();
        table.decimal("secondary_value", 10, 3).nullable();

        table.date("measurement_date").notNullable();
        table.text("notes").nullable();

        // Soft Delete Fields
        table.boolean("is_deleted").notNullable().defaultTo(false);
        table.timestamp("deleted_at", { useTz: true }).nullable();

        table.integer("deleted_by")
            .nullable()
            .references("id")
            .inTable("users")
            .onUpdate("CASCADE")
            .onDelete("RESTRICT");

        // Data Retention Fields
        table.timestamp("retention_until", { useTz: true }).nullable();
        table.boolean("retention_hold").notNullable().defaultTo(false);

        // Timestamps
        table.timestamp("created_at", { useTz: true })
            .notNullable()
            .defaultTo(knex.fn.now());

        table.timestamp("updated_at", { useTz: true })
            .notNullable()
            .defaultTo(knex.fn.now());

        // Indexes
        table.index([
            "patient_id",
            "is_deleted",
            "measurement_date"
        ], "idx_patient_measurements_date");

        table.index([
            "patient_id",
            "measurement_type",
            "measurement_date"
        ], "idx_patient_measurements_type");

        table.index([
            "is_deleted",
            "retention_until"
        ], "idx_patient_measurements_retention");
    });

    // Measurement Value Constraint
    await knex.raw(`
        ALTER TABLE patient_measurements
        ADD CONSTRAINT chk_patient_measurements_value
        CHECK (
            value <> 'NaN'::numeric
            AND (
                secondary_value IS NULL
                OR secondary_value <> 'NaN'::numeric
            )
        )
    `);

    // Soft Delete Constraint
    await knex.raw(`
        ALTER TABLE patient_measurements
        ADD CONSTRAINT chk_patient_measurements_soft_delete
        CHECK (
            (
                is_deleted = false
                AND deleted_at IS NULL
                AND deleted_by IS NULL
            )
            OR
            (
                is_deleted = true
                AND deleted_at IS NOT NULL
                AND deleted_by IS NOT NULL
            )
        )
    `);
};


// -------------------------------------------------------- Drop Patient Measurements Table -------------------------------------------------------- //

exports.down = async function (knex) {
    await knex.schema.dropTableIfExists("patient_measurements");
};