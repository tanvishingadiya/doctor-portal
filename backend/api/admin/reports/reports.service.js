const reportsModel = require("./reports.model");

const TIME_ZONE = "Asia/Kolkata";

const localToday = () => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day}`;
};

const shiftDate = (date, days) => {
  const value = new Date(`${date}T00:00:00.000Z`);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
};

const resolveDateRange = ({ from, to } = {}) => {
  const today = localToday();
  return {
    from: from ? String(from).slice(0, 10) : shiftDate(today, -6),
    to: to ? String(to).slice(0, 10) : today,
    timeZone: TIME_ZONE,
  };
};

const getDateRange = (queryOrRange) =>
  queryOrRange?.timeZone ? queryOrRange : resolveDateRange(queryOrRange);

const round = (value, decimalPlaces = 2) => {
  if (value == null || !Number.isFinite(Number(value))) return null;
  const factor = 10 ** decimalPlaces;
  return Math.round(Number(value) * factor) / factor;
};

const available = (value, reason = null) => ({
  available: true,
  value,
  ...(reason ? { reason } : {}),
});

const unavailable = (reason) => ({
  available: false,
  value: null,
  reason,
});

const buildSummary = async (dateRange) => {
  const [totalActiveProviders, activeProviderCompletedAppointments, completed, returning, topProvider] =
    await Promise.all([
      reportsModel.getTotalActiveProviders(),
      reportsModel.getActiveProviderCompletedAppointmentCount(
        dateRange.from,
        dateRange.to
      ),
      reportsModel.getCompletedAppointmentSummary(dateRange.from, dateRange.to),
      reportsModel.getReturningPatientSummary(dateRange.from, dateRange.to),
      reportsModel.getTopProvider(dateRange.from, dateRange.to),
    ]);

  const completedCount = completed.completedAppointments;
  const patientsDenominator = returning.patientsWithCompletedAppointments;
  const returningPercentage = patientsDenominator
    ? (returning.returningPatients / patientsDenominator) * 100
    : null;

  return {
    dateRange,
    totalActiveProviders: available(totalActiveProviders),
    averageConsultationsPerProvider: available(
      totalActiveProviders
        ? round(activeProviderCompletedAppointments / totalActiveProviders)
        : null,
      totalActiveProviders
        ? null
        : "No active providers are available as the denominator."
    ),
    topProvider: available(
      topProvider
        ? {
            docId: topProvider.doc_id,
            name: [topProvider.first_name, topProvider.last_name]
              .filter(Boolean)
              .join(" "),
            completedAppointments: Number(topProvider.completed_appointments),
          }
        : null,
      topProvider ? null : "No completed appointments were found in this date range."
    ),
    returningPatients: {
      available: true,
      count: returning.returningPatients,
      denominator: patientsDenominator,
      percentage:
        returningPercentage == null ? null : round(returningPercentage),
      ...(patientsDenominator
        ? {}
        : { reason: "No patients had completed appointments in this date range." }),
    },
    averageSessionsPerPatient: available(
      patientsDenominator ? round(completedCount / patientsDenominator) : null,
      patientsDenominator
        ? null
        : "No patients had completed appointments in this date range."
    ),
    averageConsultationDurationMinutes: available(
      round(completed.averageDurationMinutes),
      completed.averageDurationMinutes == null
        ? "No completed appointments had a usable duration in this date range."
        : null
    ),
  };
};

const buildPlatformUsage = (dateRange) => ({
  dateRange,
  activeUsersByWeekday: unavailable(
    "No persisted user activity or login tracking source is available."
  ),
  emergencyVisitsByWeekday: unavailable(
    "No structured emergency visit classification is available."
  ),
});

const buildAppointmentCompletion = async (dateRange) => {
  const statusRows = await reportsModel.getAppointmentStatusCounts(
    dateRange.from,
    dateRange.to
  );
  const countsByStatus = {
    upcoming: 0,
    ongoing: 0,
    completed: 0,
    cancelled: 0,
  };
  statusRows.forEach(({ status, count }) => {
    countsByStatus[status] = count;
  });
  const totalAppointments = statusRows.reduce((sum, row) => sum + row.count, 0);
  const percentagesByStatus = Object.fromEntries(
    Object.entries(countsByStatus).map(([status, count]) => [
      status,
      totalAppointments ? round((count / totalAppointments) * 100) : null,
    ])
  );
  const patientCancelledCount = statusRows.reduce(
    (sum, row) => sum + row.patientCancelledCount,
    0
  );

  return {
    dateRange,
    totalAppointments,
    countsByStatus,
    percentagesByStatus,
    patientCancelled: {
      available: true,
      value: patientCancelledCount,
      unit: "count",
      percentage:
        totalAppointments === 0
          ? null
          : round((patientCancelledCount / totalAppointments) * 100),
      denominator: {
        metric: "totalAppointments",
        value: totalAppointments,
      },
    },
    technicalCancellations: unavailable(
      "No structured technical cancellation reason is available."
    ),
  };
};

const buildPerformance = (dateRange) => ({
  dateRange,
  totalRevenue: unavailable(
    "No payment transaction records are available to establish collected revenue."
  ),
  revenueLast7Days: unavailable(
    "No payment transaction records are available to establish collected revenue."
  ),
  revenueLast30Days: unavailable(
    "No payment transaction records are available to establish collected revenue."
  ),
  emergencyPatientRevenue: unavailable(
    "Payment transaction records and structured emergency classification are unavailable."
  ),
});

const getSummary = async (queryOrRange) =>
  buildSummary(getDateRange(queryOrRange));

const getPlatformUsage = async (queryOrRange) =>
  buildPlatformUsage(getDateRange(queryOrRange));

const getAppointmentCompletion = async (queryOrRange) =>
  buildAppointmentCompletion(getDateRange(queryOrRange));

const getPerformance = async (queryOrRange) =>
  buildPerformance(getDateRange(queryOrRange));

const getReports = async (queryOrRange) => {
  const dateRange = getDateRange(queryOrRange);
  const [summary, platformUsage, appointmentCompletion, performance] =
    await Promise.all([
      buildSummary(dateRange),
      buildPlatformUsage(dateRange),
      buildAppointmentCompletion(dateRange),
      buildPerformance(dateRange),
    ]);

  return { dateRange, summary, platformUsage, appointmentCompletion, performance };
};

module.exports = {
  getReports,
  getSummary,
  getPlatformUsage,
  getAppointmentCompletion,
  getPerformance,
};
