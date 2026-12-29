const dashboardModel = require("./dashboard.model");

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

const resolveRange = ({ from, to } = {}) => {
  const today = localToday();
  return {
    from: from ? String(from).slice(0, 10) : shiftDate(today, -6),
    to: to ? String(to).slice(0, 10) : today,
    timeZone: TIME_ZONE,
  };
};

const getRequestedRange = (queryOrRange) =>
  queryOrRange?.timeZone ? queryOrRange : resolveRange(queryOrRange);

const getLabels = (from, to) => {
  const labels = [];
  for (let date = from; date <= to; date = shiftDate(date, 1)) labels.push(date);
  return labels;
};

const toCount = (value) => Number(value || 0);

const mapDailySeries = (rows, labels, key, seriesNames) => {
  const data = Object.fromEntries(seriesNames.map((name) => [name, Object.fromEntries(labels.map((date) => [date, 0]))]));
  rows.forEach((row) => {
    if (data[row[key]] && Object.prototype.hasOwnProperty.call(data[row[key]], row.date)) {
      data[row[key]][row.date] = toCount(row.count);
    }
  });
  return Object.fromEntries(Object.entries(data).map(([name, byDate]) => [name, labels.map((date) => byDate[date])]));
};

const unavailable = (reason) => ({ available: false, value: null, reason });
const available = (value) => ({ available: true, value });

const getSummary = () => dashboardModel.getSummary();

const getRegistrations = async (query) => {
  const dateRange = getRequestedRange(query);
  const rows = await dashboardModel.getRegistrations(dateRange.from, dateRange.to);
  const normalizedRows = rows.map((row) => ({
    ...row,
    role: row.role === "patient" ? "patients" : "providers",
  }));
  return {
    dateRange,
    labels: getLabels(dateRange.from, dateRange.to),
    series: mapDailySeries(normalizedRows, getLabels(dateRange.from, dateRange.to), "role", ["patients", "providers"]),
  };
};

const getConsultations = async (query) => {
  const dateRange = getRequestedRange(query);
  const rows = await dashboardModel.getConsultations(dateRange.from, dateRange.to);
  return {
    dateRange,
    labels: getLabels(dateRange.from, dateRange.to),
    series: mapDailySeries(rows, getLabels(dateRange.from, dateRange.to), "type", ["audio", "video", "chat", "other"]),
  };
};

const getAppointmentTrends = async (query) => {
  const dateRange = getRequestedRange(query);
  const labels = getLabels(dateRange.from, dateRange.to);
  const rows = await dashboardModel.getAppointmentTrends(dateRange.from, dateRange.to);
  return {
    dateRange,
    labels,
    series: mapDailySeries(rows, labels, "status", ["upcoming", "ongoing", "completed", "cancelled"]),
    otherStatuses: rows
      .filter((row) => !["upcoming", "ongoing", "completed", "cancelled"].includes(row.status))
      .map((row) => ({ date: row.date, status: row.status, count: toCount(row.count) })),
  };
};

const getActiveUsers = async (query) => ({
  dateRange: getRequestedRange(query),
  ...unavailable("No persisted user activity source is available."),
});

const getPendingActions = async () => {
  const pendingProviderVerification = await dashboardModel.getPendingProviderVerification();
  return {
    pendingProviderVerification: available(pendingProviderVerification),
    reportedUsers: unavailable("User report records are not stored in the database."),
    unresolvedSupportTickets: unavailable("Support ticket records are not stored in the database."),
    paymentFailures: unavailable("Payment transaction records are not stored in the database."),
  };
};

const getSystemAlerts = async () => {
  const [suspendedAccounts, licenseExpiryAlerts] = await Promise.all([
    dashboardModel.getSuspendedAccounts(),
    dashboardModel.getLicenseExpiryAlerts(),
  ]);
  return {
    reportedUsers: unavailable("User report records are not stored in the database."),
    systemErrors: unavailable("Structured system error records are not stored in the database."),
    suspendedAccounts: available(suspendedAccounts),
    licenseExpiryAlerts: available(licenseExpiryAlerts),
  };
};

const getDashboard = async (query) => {
  const dateRange = getRequestedRange(query);
  const [summary, consultations, registrations, appointmentTrends, activeUsers, pendingActions, systemAlerts] =
    await Promise.all([
      getSummary(),
      getConsultations(dateRange),
      getRegistrations(dateRange),
      getAppointmentTrends(dateRange),
      getActiveUsers(dateRange),
      getPendingActions(),
      getSystemAlerts(),
    ]);
  return {
    dateRange,
    summary,
    consultations,
    registrations,
    appointmentTrends,
    activeUsers,
    pendingActions,
    systemAlerts,
  };
};

module.exports = {
  getDashboard,
  getSummary,
  getConsultations,
  getRegistrations,
  getAppointmentTrends,
  getActiveUsers,
  getPendingActions,
  getSystemAlerts,
};
