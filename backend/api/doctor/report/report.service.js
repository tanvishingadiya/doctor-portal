const model = require("./report.model");

const TIME_ZONE = process.env.APP_TIME_ZONE || "Asia/Kolkata";
const COLORS = { Audio: "#6D1707", Video: "#A5C35E", Chat: "#2981C3" };
const PERIOD_TITLES = { weekly: "week", monthly: "12-month period", yearly: "5-year period" };
const fail = (status, message) => Object.assign(new Error(message), { status, statusCode: status });
const localDate = (date) => {
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit" })
    .formatToParts(date).map(({ type, value }) => [type, value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
};
const parseDate = (value) => {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
};
const asDate = (date) => date.toISOString().slice(0, 10);
const shiftDays = (date, amount) => { const next = parseDate(date); next.setUTCDate(next.getUTCDate() + amount); return asDate(next); };
const shiftMonths = (date, amount) => { const next = parseDate(date); next.setUTCMonth(next.getUTCMonth() + amount); return asDate(next); };
const monthStart = (date) => `${date.slice(0, 7)}-01`;

const makePeriod = (period) => {
  const today = localDate(new Date());
  if (period === "weekly") {
    const from = shiftDays(today, -6);
    const to = shiftDays(today, 1);
    const buckets = Array.from({ length: 7 }, (_, index) => {
      const date = shiftDays(from, index);
      const parsed = parseDate(date);
      return { key: date, date, label: new Intl.DateTimeFormat("en-US", { timeZone: "UTC", weekday: "short", day: "numeric" }).format(parsed) };
    });
    return { from, to, previousFrom: shiftDays(from, -7), previousTo: from, buckets };
  }
  if (period === "yearly") {
    const year = Number(today.slice(0, 4));
    const from = `${year - 4}-01-01`;
    const to = `${year + 1}-01-01`;
    const buckets = Array.from({ length: 5 }, (_, index) => {
      const bucketYear = year - 4 + index;
      return { key: String(bucketYear), date: `${bucketYear}-01-01`, label: String(bucketYear) };
    });
    return { from, to, previousFrom: `${year - 9}-01-01`, previousTo: from, buckets };
  }
  const currentMonth = monthStart(today);
  const from = shiftMonths(currentMonth, -11);
  const to = shiftMonths(currentMonth, 1);
  const buckets = Array.from({ length: 12 }, (_, index) => {
    const date = shiftMonths(from, index);
    const parsed = parseDate(date);
    return { key: date.slice(0, 7), date, label: new Intl.DateTimeFormat("en-US", { timeZone: "UTC", month: "short", year: "2-digit" }).format(parsed) };
  });
  return { from, to, previousFrom: shiftMonths(from, -12), previousTo: from, buckets };
};

const bucketKey = (dateValue, period) => {
  const date = localDate(new Date(dateValue));
  return period === "weekly" ? date : period === "yearly" ? date.slice(0, 4) : date.slice(0, 7);
};
const titleCase = (value) => value.replaceAll("_", " ").replace(/\b\w/g, (char) => char.toUpperCase());
const normalizedStatus = (value) => String(value || "").trim().toLowerCase().replace(/[\s-]+/g, "_");
const normalizedType = (value) => {
  const type = String(value || "").trim().toLowerCase();
  if (type.startsWith("audio")) return "audio";
  if (type.startsWith("chat")) return "chat";
  return "video";
};
const currency = (minor, currencyCode = "INR") => new Intl.NumberFormat("en-IN", { style: "currency", currency: currencyCode, maximumFractionDigits: 0 }).format(Number(minor || 0) / 100);
const pct = (numerator, denominator) => denominator ? Math.round((numerator / denominator) * 100) : 0;
const changeText = (current, previous) => {
  if (!previous) return current ? "New" : "0%";
  const change = Math.round(((current - previous) / Math.abs(previous)) * 100);
  return `${change > 0 ? "+" : ""}${change}%`;
};
const appointmentScope = (rows) => rows.filter((row) => ["completed", "in_progress", "no_show"].includes(normalizedStatus(row.status)));
const getStats = (rows, invoices) => {
  const scoped = appointmentScope(rows);
  const completed = scoped.filter((row) => normalizedStatus(row.status) === "completed");
  const noShows = scoped.filter((row) => normalizedStatus(row.status) === "no_show");
  const patients = new Map();
  completed.forEach((row) => patients.set(row.patient_id, (patients.get(row.patient_id) || 0) + 1));
  const returning = [...patients.values()].filter((count) => count > 1).length;
  const paidInr = invoices.filter((invoice) => normalizedStatus(invoice.status) === "paid" && invoice.currency === "INR");
  return {
    total: scoped.length,
    completed: completed.length,
    averageMinutes: completed.length ? Math.round(completed.reduce((sum, row) => sum + Number(row.duration_minutes || 0), 0) / completed.length) : 0,
    followUpRate: pct(returning, patients.size),
    noShowRate: pct(noShows.length, completed.length + noShows.length),
    revenueMinor: paidInr.reduce((sum, invoice) => sum + Number(invoice.total_minor || 0), 0),
  };
};

const getDoctorAnalytics = async (user, period = "monthly", { page = 1, pageSize = 10 } = {}) => {
  if (!Object.hasOwn(PERIOD_TITLES, period)) throw fail(400, "Period must be weekly, monthly, or yearly");
  if (String(user.roleName || "").toLowerCase() !== "doctor") throw fail(403, "Doctor access is required");
  const doctor = await model.getDoctor(user.id);
  if (!doctor) throw fail(403, "Active doctor profile is required");
  const range = makePeriod(period);
  const [appointments, previousAppointments, invoices, previousInvoices, prescriptions, medications, engagedIds] = await Promise.all([
    model.listAppointments(doctor.id, range.from, range.to, TIME_ZONE),
    model.listAppointments(doctor.id, range.previousFrom, range.previousTo, TIME_ZONE),
    model.listInvoices(doctor.id, range.from, range.to, TIME_ZONE),
    model.listInvoices(doctor.id, range.previousFrom, range.previousTo, TIME_ZONE),
    model.listPrescriptions(doctor.id, range.from, range.to, TIME_ZONE),
    model.listMedicationCounts(doctor.id, range.from, range.to, TIME_ZONE),
    model.listEngagedPatientIds(doctor.id, range.from, range.to, TIME_ZONE),
  ]);

  const currentStats = getStats(appointments, invoices);
  const previousStats = getStats(previousAppointments, previousInvoices);
  const completed = appointmentScope(appointments).filter((row) => normalizedStatus(row.status) === "completed");
  const scopedPatientIds = new Set(appointmentScope(appointments).map((row) => row.patient_id));
  const prescriptionAppointmentIds = new Set(prescriptions.map((row) => row.appointment_id).filter(Boolean).map(Number));
  const patientsWithPrescription = new Set(completed.filter((row) => prescriptionAppointmentIds.has(Number(row.id))).map((row) => row.patient_id));
  const engagedPatientIds = new Set(engagedIds.map((row) => row.patient_id));
  const typeLabels = ["Audio", "Video", "Chat"];
  const counts = Object.fromEntries(typeLabels.map((type) => [type.toLowerCase(), range.buckets.map(() => 0)]));
  const revenueByType = Object.fromEntries(typeLabels.map((type) => [type.toLowerCase(), range.buckets.map(() => 0)]));
  const revenueSeries = range.buckets.map(() => 0);
  const hourCounts = Array(24).fill(0);
  const keyToIndex = new Map(range.buckets.map((bucket, index) => [bucket.key, index]));

  completed.forEach((row) => {
    const index = keyToIndex.get(bucketKey(row.scheduled_at, period));
    const type = normalizedType(row.consultation_type);
    if (index !== undefined && counts[type]) counts[type][index] += 1;
    const hour = Number(new Intl.DateTimeFormat("en-US", { timeZone: TIME_ZONE, hour: "2-digit", hourCycle: "h23" }).format(new Date(row.scheduled_at)));
    if (Number.isInteger(hour) && hour >= 0 && hour < 24) hourCounts[hour] += 1;
  });

  const inrInvoices = invoices.filter((invoice) => invoice.currency === "INR");
  inrInvoices.forEach((invoice) => {
    if (normalizedStatus(invoice.status) !== "paid") return;
    const index = keyToIndex.get(bucketKey(invoice.issued_at, period));
    if (index === undefined) return;
    const amount = Number(invoice.total_minor || 0) / 100;
    revenueSeries[index] += amount;
    const type = normalizedType(invoice.consultation_type);
    if (revenueByType[type]) revenueByType[type][index] += amount;
  });

  const maxMedications = medications.reduce((sum, item) => sum + Number(item.count), 0);
  const medicationColors = ["#00C684", "#FEAE4D", "#2A8BFE", "#6D1707"];
  const prescriptionCategories = medications.map((item, index) => ({
    name: item.name,
    percent: pct(Number(item.count), maxMedications),
    color: medicationColors[index % medicationColors.length],
  }));
  const pendingPayoutMinor = inrInvoices.filter((item) => item.status === "paid" && item.payout_status === "pending")
    .reduce((sum, item) => sum + Number(item.net_earnings_minor || 0), 0);
  const completedPaymentMinor = inrInvoices.filter((item) => item.status === "paid")
    .reduce((sum, item) => sum + Number(item.total_minor || 0), 0);
  const settledPayoutMinor = inrInvoices.filter((item) => item.status === "paid" && item.payout_status === "settled")
    .reduce((sum, item) => sum + Number(item.net_earnings_minor || 0), 0);
  const invoiceForAppointment = (appointment) => {
    const paddedId = String(appointment.id).padStart(4, "0");
    const references = new Set([String(appointment.id), `APT-${paddedId}`]);
    return inrInvoices.find((invoice) => normalizedStatus(invoice.status) === "paid"
      && references.has(String(invoice.consultation_reference || "").trim().toUpperCase()));
  };

  const allReportRows = appointments.map((row) => {
    const invoice = invoiceForAppointment(row);
    return {
      id: row.id,
      date: new Intl.DateTimeFormat("en-GB", { timeZone: TIME_ZONE, day: "2-digit", month: "short", year: "numeric" }).format(new Date(row.scheduled_at)),
      patientId: `PAT-${String(row.patient_id).padStart(5, "0")}`,
      type: titleCase(row.consultation_type),
      duration: `${row.duration_minutes} min`,
      status: titleCase(normalizedStatus(row.status)),
      revenue: invoice ? currency(invoice.total_minor, invoice.currency) : "—",
      prescription: prescriptionAppointmentIds.has(Number(row.id)) ? "Yes" : "No",
    };
  });
  const reportRows = allReportRows.slice((page - 1) * pageSize, page * pageSize);

  const cardValues = [
    { key: "total", title: "Total Consultations", value: String(currentStats.total), change: changeText(currentStats.total, previousStats.total), note: `vs previous ${PERIOD_TITLES[period]}`, noteColor: "#42A55B", bg: "#FFF6ED" },
    { key: "completed", title: "Completed Consultations", value: String(currentStats.completed), change: changeText(currentStats.completed, previousStats.completed), note: `vs previous ${PERIOD_TITLES[period]}`, noteColor: "#42A55B", bg: "#F4F9FF", large: true },
    { key: "average", title: "Average Consultation Time", value: `${currentStats.averageMinutes}m`, note: "Based on scheduled duration", noteColor: "#4A5565", bg: "#F3FBF6" },
    { key: "followup", title: "Follow Up Rate", value: `${currentStats.followUpRate}%`, change: changeText(currentStats.followUpRate, previousStats.followUpRate), note: "repeat patient rate", noteColor: "#4A5565", bg: "#F4F1FF" },
    { key: "revenue", title: "Revenue Generated", value: currency(currentStats.revenueMinor), change: changeText(currentStats.revenueMinor, previousStats.revenueMinor), note: "from paid INR invoices", noteColor: "#4A5565", bg: "#FDFFF1", large: true },
    { key: "noshow", title: "No Show Rate", value: `${currentStats.noShowRate}%`, change: changeText(currentStats.noShowRate, previousStats.noShowRate), note: "of completed and no-show visits", noteColor: "#654A4A", bg: "#FFF1FF", large: true },
  ];

  const engagementMetrics = [
    { label: "Repeat Patient Rate", percent: currentStats.followUpRate, color: "#00C684" },
    { label: "Appointment Completion", percent: pct(completed.length, appointmentScope(appointments).length), color: "#FEAE4D" },
    { label: "Prescription Coverage", percent: pct(patientsWithPrescription.size, new Set(completed.map((row) => row.patient_id)).size), color: "#2A8BFE" },
    { label: "Patient Message Engagement", percent: pct([...engagedPatientIds].filter((id) => scopedPatientIds.has(id)).length, scopedPatientIds.size), color: "#6D1707" },
  ];
  const hourLabels = ["12 am", "1 am", "2 am", "3 am", "4 am", "5 am", "6 am", "7 am", "8 am", "9 am", "10 am", "11 am", "12 pm", "1 pm", "2 pm", "3 pm", "4 pm", "5 pm", "6 pm", "7 pm", "8 pm", "9 pm", "10 pm", "11 pm"];
  const peakValue = Math.max(0, ...hourCounts);

  return {
    period,
    range: { from: range.from, to: shiftDays(range.to, -1) },
    labels: range.buckets.map((bucket) => bucket.label),
    statCards: cardValues,
    consultationSeries: typeLabels.map((type) => ({ name: type, color: COLORS[type], data: counts[type.toLowerCase()] })),
    revenueSeries: [{ name: "Revenue", color: "#659880", data: revenueSeries }],
    revenueByTypeSeries: typeLabels.map((type) => ({ name: type, color: COLORS[type], data: revenueByType[type.toLowerCase()] })),
    revenueSummary: [
      ["Total Revenue", currency(completedPaymentMinor)],
      ["Pending Payout", currency(pendingPayoutMinor)],
      ["Payout Settled", currency(settledPayoutMinor)],
    ],
    peakHours: hourCounts.map((value, hour) => ({ label: hourLabels[hour], value, highlight: value === peakValue && value > 0 })),
    prescriptionCategories,
    totalPrescriptions: prescriptions.length,
    engagementMetrics,
    reportColumns: [
      { key: "date", label: "Date", width: 189 }, { key: "patientId", label: "Patient Id", width: 336 },
      { key: "type", label: "Type", width: 280 }, { key: "duration", label: "Duration", width: 261 },
      { key: "status", label: "Status", width: 261 }, { key: "revenue", label: "Revenue", width: 261 },
      { key: "prescription", label: "Prescription", width: 236 },
    ],
    reportRows,
    reportPagination: { page, page_size: pageSize, total: allReportRows.length },
  };
};

const exportCsv = async (user, period) => {
  const report = await getDoctorAnalytics(user, period, { page: 1, pageSize: Number.MAX_SAFE_INTEGER });
  const headers = report.reportColumns.map((column) => column.label);
  const keys = report.reportColumns.map((column) => column.key);
  const escape = (value) => `"${String(value ?? "").replaceAll('"', '""')}"`;
  return [headers, ...report.reportRows.map((row) => keys.map((key) => row[key]))]
    .map((row) => row.map(escape).join(",")).join("\r\n");
};

module.exports = { getDoctorAnalytics, exportCsv };
