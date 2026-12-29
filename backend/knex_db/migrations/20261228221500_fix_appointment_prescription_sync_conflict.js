exports.up = async function (knex) {
  if (
    !(await knex.schema.hasTable("prescriptions")) ||
    !(await knex.schema.hasTable("appointment_prescriptions")) ||
    !(await knex.schema.hasColumn("appointment_prescriptions", "doctor_prescription_id"))
  ) {
    return;
  }

  await knex.raw(
    "CREATE UNIQUE INDEX IF NOT EXISTS appointment_prescriptions_doctor_rx_idx ON appointment_prescriptions (doctor_prescription_id) WHERE doctor_prescription_id IS NOT NULL"
  );

  await knex.raw(`CREATE OR REPLACE FUNCTION sync_doctor_appointment_prescription(prescription_key integer) RETURNS void AS $$
    BEGIN
      DELETE FROM appointment_prescriptions WHERE doctor_prescription_id = prescription_key;
      INSERT INTO appointment_prescriptions (doctor_prescription_id, appointment_id, prescribed_by, specialty, prescribed_date, status, medications, created_at, updated_at)
      SELECT rx.id, rx.appointment_id, CONCAT_WS(' ', 'Dr.', u.first_name, u.last_name), COALESCE(dp.specialties->>0, 'General'),
        COALESCE(rx.prescription_date::date, rx.created_at::date, CURRENT_DATE), INITCAP(rx.status),
        COALESCE((SELECT jsonb_agg(jsonb_build_object('name', pm.name, 'dosage', pm.dosage, 'frequency', pm.frequency,
          'duration', pm.duration, 'timing', pm.frequency, 'instruction', pm.instructions)) FROM prescription_medications pm WHERE pm.prescription_id = rx.id), '[]'::jsonb),
        COALESCE(rx.created_at, NOW()), COALESCE(rx.updated_at, NOW())
      FROM prescriptions rx JOIN doctor d ON d.doc_id = COALESCE(rx.doctor_id, rx.doc_id)
      JOIN users u ON u.id = d.user_id LEFT JOIN doctor_profiles dp ON dp.doctor_id = d.doc_id
      WHERE rx.id = prescription_key AND rx.appointment_id IS NOT NULL AND rx.is_deleted = false
      ON CONFLICT (doctor_prescription_id) WHERE doctor_prescription_id IS NOT NULL DO UPDATE SET appointment_id = EXCLUDED.appointment_id,
        prescribed_by = EXCLUDED.prescribed_by, specialty = EXCLUDED.specialty, prescribed_date = EXCLUDED.prescribed_date,
        status = EXCLUDED.status, medications = EXCLUDED.medications, updated_at = EXCLUDED.updated_at;
    END;
  $$ LANGUAGE plpgsql`);
};

// Keep the corrected trigger on rollback: restoring the prior definition brings
// back the prescription-save 500 against the partial unique index.
exports.down = async function () {};
