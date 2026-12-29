exports.up = async function (knex) {
  if (await knex.schema.hasTable("prescription_items")) {
    const hasDoctorMedicationId = await knex.schema.hasColumn("prescription_items", "doctor_medication_id");
    const relation = await knex.raw(
      "SELECT relkind FROM pg_class WHERE oid = to_regclass(?)",
      ["prescription_items"]
    );
    if (hasDoctorMedicationId && ["r", "p"].includes(relation.rows[0]?.relkind)) {
      await knex.raw(
        "CREATE UNIQUE INDEX IF NOT EXISTS prescription_items_doctor_medication_idx ON prescription_items (doctor_medication_id) WHERE doctor_medication_id IS NOT NULL"
      );
      await knex.raw(`CREATE OR REPLACE FUNCTION sync_doctor_prescription_item() RETURNS trigger AS $$
        BEGIN
          IF TG_OP = 'DELETE' THEN
            DELETE FROM prescription_items WHERE doctor_medication_id = OLD.id;
            RETURN OLD;
          END IF;
          INSERT INTO prescription_items (doctor_medication_id, prescription_id, medicine_name, dosage, frequency, duration, instructions)
          VALUES (NEW.id, NEW.prescription_id, NEW.name, NEW.dosage, NEW.frequency, NEW.duration, NEW.instructions)
          ON CONFLICT (doctor_medication_id) WHERE doctor_medication_id IS NOT NULL DO UPDATE SET prescription_id = EXCLUDED.prescription_id,
            medicine_name = EXCLUDED.medicine_name, dosage = EXCLUDED.dosage, frequency = EXCLUDED.frequency,
            duration = EXCLUDED.duration, instructions = EXCLUDED.instructions;
          RETURN NEW;
        END;
      $$ LANGUAGE plpgsql`);
    }
  }

  if (await knex.schema.hasTable("appointment_lab_orders")) {
    const hasDoctorLabOrderId = await knex.schema.hasColumn("appointment_lab_orders", "doctor_lab_order_id");
    const relation = await knex.raw(
      "SELECT relkind FROM pg_class WHERE oid = to_regclass(?)",
      ["appointment_lab_orders"]
    );
    if (hasDoctorLabOrderId && ["r", "p"].includes(relation.rows[0]?.relkind)) {
      await knex.raw(
        "CREATE UNIQUE INDEX IF NOT EXISTS appointment_lab_orders_doctor_order_idx ON appointment_lab_orders (doctor_lab_order_id) WHERE doctor_lab_order_id IS NOT NULL"
      );
      await knex.raw(`CREATE OR REPLACE FUNCTION sync_doctor_appointment_lab_order(order_key integer) RETURNS void AS $$
        BEGIN
          DELETE FROM appointment_lab_orders WHERE doctor_lab_order_id = order_key;
          INSERT INTO appointment_lab_orders (doctor_lab_order_id, appointment_id, test_name, ordered_by, order_date, lab_partner, status, created_at, updated_at)
          SELECT lo.id, rx.appointment_id, COALESCE(lo.test_name, lo.test), CONCAT_WS(' ', 'Dr.', u.first_name, u.last_name),
            COALESCE(lo.order_date::date, lo.ordered_at::date, lo.created_at::date, CURRENT_DATE), COALESCE(lo.lab_name, lo.lab_partner),
            INITCAP(lo.status), COALESCE(lo.created_at, NOW()), COALESCE(lo.updated_at, NOW())
          FROM lab_orders lo JOIN prescriptions rx ON rx.id = lo.prescription_id
          JOIN doctor d ON d.doc_id = COALESCE(lo.doctor_id, lo.doc_id) JOIN users u ON u.id = d.user_id
          WHERE lo.id = order_key AND rx.appointment_id IS NOT NULL AND lo.is_deleted = false
          ON CONFLICT (doctor_lab_order_id) WHERE doctor_lab_order_id IS NOT NULL DO UPDATE SET appointment_id = EXCLUDED.appointment_id,
            test_name = EXCLUDED.test_name, ordered_by = EXCLUDED.ordered_by, order_date = EXCLUDED.order_date,
            lab_partner = EXCLUDED.lab_partner, status = EXCLUDED.status, updated_at = EXCLUDED.updated_at;
        END;
      $$ LANGUAGE plpgsql`);
    }
  }
};

// Preserve the corrected conflict targets if this repair is rolled back.
exports.down = async function () {};
