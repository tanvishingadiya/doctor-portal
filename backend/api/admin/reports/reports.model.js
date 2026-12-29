const db = require("../../../knex_db/db");

const LOCAL_DATE_FILTER =
  "((?? AT TIME ZONE 'Asia/Kolkata')::date between ?::date and ?::date)";

const countResult = async (query) => {
  const row = await query.first();
  return Number(row?.count || 0);
};

const applyCompletedDateRange = (query, from, to) =>
  query
    .whereRaw("LOWER(appointments.status) = 'completed'")
    // Completed consultation metrics use actual start time, falling back to the scheduled date.
    .whereRaw(
      `${LOCAL_DATE_FILTER}`,
      [db.raw("COALESCE(appointments.start_time, appointments.scheduled_at)"), from, to]
    );

const getTotalActiveProviders = () =>
  countResult(
    db("doctor")
      .join("users", "doctor.user_id", "users.id")
      .where("users.is_deleted", false)
      .andWhere("users.status", "active")
      .count("doctor.doc_id as count")
  );

const getCompletedAppointmentSummary = async (from, to) => {
  const query = applyCompletedDateRange(
    db("appointments"),
    from,
    to
  );
  const row = await query
    .select(db.raw("COUNT(*)::int as completed_appointments"))
    .select(db.raw("COUNT(DISTINCT appointments.patient_id)::int as patients_with_completed_appointments"))
    .select(
      db.raw(
        `AVG(COALESCE(
          CASE WHEN appointments.duration_minutes >= 0
            THEN appointments.duration_minutes::numeric
          END,
          CASE
            WHEN appointments.start_time IS NOT NULL
              AND appointments.end_time IS NOT NULL
              AND appointments.end_time >= appointments.start_time
            THEN EXTRACT(EPOCH FROM (appointments.end_time - appointments.start_time)) / 60
          END
        )) as average_duration_minutes`
      )
    )
    .first();

  return {
    completedAppointments: Number(row?.completed_appointments || 0),
    patientsWithCompletedAppointments: Number(
      row?.patients_with_completed_appointments || 0
    ),
    averageDurationMinutes:
      row?.average_duration_minutes == null
        ? null
        : Number(row.average_duration_minutes),
  };
};

const getActiveProviderCompletedAppointmentCount = async (from, to) => {
  const query = applyCompletedDateRange(
    db("appointments")
      .join("doctor", "appointments.doc_id", "doctor.doc_id")
      .join("users", "doctor.user_id", "users.id")
      .where("users.is_deleted", false)
      .andWhere("users.status", "active"),
    from,
    to
  );

  return countResult(query.count("appointments.id as count"));
};

const getReturningPatientSummary = async (from, to) => {
  const patientAppointments = applyCompletedDateRange(
    db("appointments"),
    from,
    to
  )
    .select("appointments.patient_id")
    .count("appointments.id as completed_count")
    .groupBy("appointments.patient_id");

  const row = await db
    .from(patientAppointments.as("patient_appointments"))
    .select(db.raw("COUNT(*)::int as patients_with_completed_appointments"))
    .select(
      db.raw(
        "COUNT(*) FILTER (WHERE completed_count > 1)::int as returning_patients"
      )
    )
    .first();

  return {
    patientsWithCompletedAppointments: Number(
      row?.patients_with_completed_appointments || 0
    ),
    returningPatients: Number(row?.returning_patients || 0),
  };
};

const getTopProvider = async (from, to) => {
  const query = applyCompletedDateRange(
    db("appointments")
      .join("doctor", "appointments.doc_id", "doctor.doc_id")
      .join("users", "doctor.user_id", "users.id")
      .where("users.is_deleted", false)
      .andWhere("users.status", "active"),
    from,
    to
  );

  return query
    .select("doctor.doc_id")
    .select("users.first_name", "users.last_name")
    .count("appointments.id as completed_appointments")
    .groupBy("doctor.doc_id", "users.first_name", "users.last_name")
    .orderBy("completed_appointments", "desc")
    .orderBy("doctor.doc_id", "asc")
    .first();
};

const getAppointmentStatusCounts = async (from, to) => {
  // Appointment completion is attributed to scheduled_at; rows without it cannot be assigned to a scheduled-date range.
  const rows = await db("appointments")
    .select(db.raw("LOWER(appointments.status) as status"))
    .count("appointments.id as count")
    .select(
      db.raw(
        `COUNT(appointments.id) FILTER (
          WHERE LOWER(appointments.status) = 'cancelled'
            AND LOWER(roles.name) = 'patient'
        )::int as patient_cancelled_count`
      )
    )
    .leftJoin("users as canceling_user", "appointments.cancelled_by", "canceling_user.id")
    .leftJoin("roles", "canceling_user.role_id", "roles.id")
    .whereNotNull("appointments.scheduled_at")
    .whereRaw(LOCAL_DATE_FILTER, ["appointments.scheduled_at", from, to])
    .groupByRaw("LOWER(appointments.status)")
    .orderBy("status");

  return rows.map((row) => ({
    status: row.status,
    count: Number(row.count || 0),
    patientCancelledCount: Number(row.patient_cancelled_count || 0),
  }));
};

module.exports = {
  getTotalActiveProviders,
  getCompletedAppointmentSummary,
  getActiveProviderCompletedAppointmentCount,
  getReturningPatientSummary,
  getTopProvider,
  getAppointmentStatusCounts,
};
