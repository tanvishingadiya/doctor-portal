exports.up = async function (knex) {
  const hasStartAt = await knex.schema.hasColumn("doctor_availability", "start_at");
  if (hasStartAt) {
    await knex.schema.renameTable("doctor_availability", "doctor_schedule_rules");
  } else if (!(await knex.schema.hasTable("doctor_schedule_rules"))) {
    await knex.schema.createTable("doctor_schedule_rules", (table) => {
      table.increments("id").primary();
      table.integer("doctor_id").notNullable().references("doc_id").inTable("doctor").onDelete("CASCADE");
      table.timestamp("start_at", { useTz: true }).notNullable();
      table.timestamp("end_at", { useTz: true }).notNullable();
      table.integer("slot_duration_minutes").notNullable();
      table.integer("buffer_minutes").notNullable();
      table.integer("max_appointments").notNullable();
      table.enu("consultation_type", ["video", "audio", "in_person"]).notNullable();
      table.timestamp("created_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
      table.unique(["doctor_id", "start_at", "end_at"], { indexName: "doctor_availability_window_unique" });
    });
  }
  await knex.raw(`
    ALTER TABLE doctor_schedule_rules
      DROP CONSTRAINT doctor_availability_window_unique,
      ALTER COLUMN start_at DROP NOT NULL,
      ALTER COLUMN end_at DROP NOT NULL,
      ALTER COLUMN slot_duration_minutes DROP NOT NULL,
      ALTER COLUMN buffer_minutes DROP NOT NULL,
      ALTER COLUMN max_appointments DROP NOT NULL,
      ALTER COLUMN consultation_type DROP NOT NULL,
      ADD COLUMN kind text NOT NULL DEFAULT 'availability',
      ADD COLUMN weekdays smallint[],
      ADD COLUMN start_date date,
      ADD COLUMN end_date date,
      ADD COLUMN start_time time,
      ADD COLUMN end_time time,
      ADD COLUMN time_zone text,
      ADD COLUMN override_type text,
      ADD COLUMN apply_to_recurring boolean,
      ADD COLUMN reason varchar(255),
      ADD COLUMN note text,
      ADD CONSTRAINT doctor_schedule_rule_kind CHECK (
        kind IN ('availability', 'recurring_availability', 'block', 'exception')
      ),
      ADD CONSTRAINT doctor_schedule_rule_window CHECK (
        (kind = 'recurring_availability' AND start_at IS NULL AND end_at IS NULL
          AND cardinality(weekdays) > 0 AND weekdays IS NOT NULL
          AND weekdays <@ ARRAY[1,2,3,4,5,6,7]::smallint[]
          AND start_date IS NOT NULL AND (end_date IS NULL OR end_date >= start_date)
          AND start_time IS NOT NULL AND end_time > start_time AND end_time IS NOT NULL
          AND time_zone IS NOT NULL)
        OR (kind <> 'recurring_availability' AND start_at IS NOT NULL AND end_at > start_at AND end_at IS NOT NULL
          AND weekdays IS NULL AND start_date IS NULL AND end_date IS NULL
          AND start_time IS NULL AND end_time IS NULL AND time_zone IS NULL)
      ),
      ADD CONSTRAINT doctor_schedule_rule_override CHECK (
        (kind = 'exception' AND override_type IS NOT NULL AND override_type IN (
          'unavailable', 'limited_slots', 'custom_hours', 'extra_availability'
        ))
        OR (kind <> 'exception' AND override_type IS NULL)
      ),
      ADD CONSTRAINT doctor_schedule_availability_settings CHECK (
        kind <> 'availability' OR (
          slot_duration_minutes IS NOT NULL AND buffer_minutes IS NOT NULL
          AND max_appointments IS NOT NULL AND consultation_type IS NOT NULL
        )
      );

    CREATE UNIQUE INDEX doctor_schedule_dated_window_unique
      ON doctor_schedule_rules (doctor_id, kind, start_at, end_at)
      WHERE kind <> 'recurring_availability';
    CREATE UNIQUE INDEX doctor_schedule_recurring_window_unique
      ON doctor_schedule_rules (doctor_id, weekdays, start_date,
        COALESCE(end_date, 'infinity'::date), start_time, end_time, time_zone)
      WHERE kind = 'recurring_availability';
  `);
};

exports.down = async function (knex) {
  const { rows } = await knex.raw(
    "SELECT EXISTS (SELECT 1 FROM doctor_schedule_rules WHERE kind <> 'availability') AS has_other_rules"
  );
  if (rows[0].has_other_rules) {
    throw new Error("Rollback would lose doctor schedule rules");
  }

  await knex.raw(`
    DROP INDEX doctor_schedule_dated_window_unique;
    DROP INDEX doctor_schedule_recurring_window_unique;
    ALTER TABLE doctor_schedule_rules
      DROP COLUMN kind, DROP COLUMN weekdays, DROP COLUMN start_date, DROP COLUMN end_date,
      DROP COLUMN start_time, DROP COLUMN end_time, DROP COLUMN time_zone, DROP COLUMN override_type,
      DROP COLUMN apply_to_recurring, DROP COLUMN reason, DROP COLUMN note,
      ALTER COLUMN start_at SET NOT NULL, ALTER COLUMN end_at SET NOT NULL,
      ALTER COLUMN slot_duration_minutes SET NOT NULL, ALTER COLUMN buffer_minutes SET NOT NULL,
      ALTER COLUMN max_appointments SET NOT NULL, ALTER COLUMN consultation_type SET NOT NULL,
      ADD CONSTRAINT doctor_availability_window_unique UNIQUE (doctor_id, start_at, end_at);
  `);
  await knex.schema.renameTable("doctor_schedule_rules", "doctor_availability");
};
