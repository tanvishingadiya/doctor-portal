// Mock data for Doctor > Reports & Analytics. Replace with API data (per selected period) later.

// Cards on top. `change` (optional) is the green figure at the start of the line under the number; noteColor -> its colour.
export const statCards = [
    { key: "total", title: "Total Consultations", value: "342", change: "+12%", note: "from Last Month", noteColor: "#42A55B", bg: "#FFF6ED" },
    { key: "completed", title: "Completed Consultations", value: "475", change: "+10%", note: "from Last Month", noteColor: "#42A55B", bg: "#F4F9FF", large: true },
    { key: "average", title: "Average Consultation Time", value: "28m", note: "Within Target Range", noteColor: "#4A5565", bg: "#F3FBF6" },
    { key: "followup", title: "Follow Up Rate", value: "68%", note: "+ 5% from last month", noteColor: "#4A5565", bg: "#F4F1FF" },
    { key: "revenue", title: "Revenue Generated", value: "\u20B980.5 lakh", note: "+2% from last year", noteColor: "#4A5565", bg: "#FDFFF1", large: true },
    { key: "noshow", title: "No Show Rate", value: "5%", note: "- 5% from last month", noteColor: "#654A4A", bg: "#FFF1FF", large: true },
];

// One value per month (Jan - Dec).
export const consultationSeries = [
    { name: "Audio", color: "#6D1707", data: [368, 705, 325, 584, 287, 672, 245, 267, 626, 942, 378, 481] },
    { name: "Video", color: "#A5C35E", data: [0, 435, 768, 204, 699, 270, 60, 462, 24, 994, 39, 455] },
    { name: "Chat", color: "#2981C3", data: [951, 179, 479, 650, 298, 869, 811, 744, 297, 51, 891, 563] },
];

// Revenue in thousands (axis shows 250k, 500k ...).
export const revenueSeries = [
    { name: "Revenue", color: "#659880", data: [215, 985, 92, 99, 308, 643, 785, 991, 482, 963, 967, 106] },
];

export const revenueSummary = [
    ["Total Revenue", "\u20B98,250"],
    ["Pending Payout", "\u20B93,250"],
    ["Completed Payment", "\u20B95,000"],
];

// highlight -> the darker bar in the design (busiest hour)
export const peakHours = [
    { label: "9 am", value: 3 },
    { label: "10 am", value: 7.6, highlight: true },
    { label: "11 am", value: 4 },
    { label: "12 pm", value: 1 },
    { label: "1 pm", value: 2 },
    { label: "2 pm", value: 5 },
    { label: "3 pm", value: 2 },
    { label: "4 pm", value: 2 },
];

export const prescriptionCategories = [
    { name: "Antibiotics", percent: 40, color: "#00C684" },
    { name: "Pain Relief", percent: 25, color: "#FEAE4D" },
    { name: "Supplements", percent: 20, color: "#2A8BFE" },
    { name: "Others", percent: 15, color: "#6D1707" },
];
export const totalPrescriptions = 180;

export const engagementMetrics = [
    { label: "Follow Up Visits", percent: 68, color: "#00C684" },
    { label: "Consultations Completed", percent: 87, color: "#FEAE4D" },
    { label: "Patient Engagement", percent: 75, color: "#2A8BFE" },
    { label: "Treatment Adherence", percent: 72, color: "#6D1707" },
];

// Detailed report table. width = Figma px (used as a ratio).
export const reportColumns = [
    { key: "date", label: "Date", width: 189 },
    { key: "patientId", label: "Patient Id", width: 336 },
    { key: "type", label: "Type", width: 280 },
    { key: "duration", label: "Duration", width: 261 },
    { key: "status", label: "Status", width: 261 },
    { key: "revenue", label: "Revenue", width: 261 },
    { key: "prescription", label: "Prescription", width: 236 },
];

export const reportRows = [
    { id: 1, date: "12 Apr 2026", patientId: "#P01234", type: "Video", duration: "25 min", status: "Completed", revenue: "\u20B9300", prescription: "Yes" },
    { id: 2, date: "12 Apr 2026", patientId: "#P0124", type: "Audio", duration: "30 min", status: "Completed", revenue: "\u20B9300", prescription: "Yes" },
    { id: 3, date: "12 Apr 2026", patientId: "#P12345", type: "Chat", duration: "10 min", status: "Completed", revenue: "\u20B90", prescription: "No" },
    { id: 4, date: "12 Apr 2026", patientId: "#P2345", type: "Video", duration: "90 min", status: "Completed", revenue: "\u20B9600", prescription: "Yes" },
    { id: 5, date: "12 Apr 2026", patientId: "#P4578", type: "Video", duration: "25 min", status: "Completed", revenue: "\u20B9300", prescription: "Yes" },
];
