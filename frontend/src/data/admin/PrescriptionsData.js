// One object per table row. Replace with an API response later.
const flagged = ["Unusual prescribing frequency detected", "High dosage pattern observed"];

export const prescriptions = [
    { id: 1, rx: "RX-20341", patient: "Aarav Patel", provider: "Dr Riya Mehta", issued: "12 Mar 2026", medication: "Vitamin D3", status: "Active", flagSummary: "No flags", flags: [], pattern: { byProvider: 12, average: 18, status: "Within normal range" } },
    { id: 2, rx: "RX-20342", patient: "Neha Sharma", provider: "Dr. Arjun Shah", issued: "14 Mar 2026", medication: "High-dose Antibiotics", status: "Active", flagSummary: "Unusual frequency", flags: flagged, pattern: { byProvider: 42, average: 18, status: "Above normal range" } },
    { id: 3, rx: "RX-20343", patient: "Aarav Patel", provider: "Dr Riya Mehta", issued: "12 Mar 2026", medication: "Vitamin D3", status: "Active", flagSummary: "No flags", flags: [], pattern: { byProvider: 12, average: 18, status: "Within normal range" } },
    { id: 4, rx: "RX-20344", patient: "Aarav Patel", provider: "Dr Riya Mehta", issued: "12 Mar 2026", medication: "Vitamin D3", status: "Active", flagSummary: "No flags", flags: [], pattern: { byProvider: 12, average: 18, status: "Within normal range" } },
    { id: 5, rx: "RX-20345", patient: "Aarav Patel", provider: "Dr Riya Mehta", issued: "12 Mar 2026", medication: "Vitamin D3", status: "Active", flagSummary: "No flags", flags: [], pattern: { byProvider: 12, average: 18, status: "Within normal range" } },
    { id: 6, rx: "RX-20346", patient: "Aarav Patel", provider: "Dr Riya Mehta", issued: "12 Mar 2026", medication: "Vitamin D3", status: "Active", flagSummary: "No flags", flags: [], pattern: { byProvider: 12, average: 18, status: "Within normal range" } },
    { id: 7, rx: "RX-20347", patient: "Neha Sharma", provider: "Dr. Arjun Shah", issued: "14 Mar 2026", medication: "High-dose Antibiotics", status: "Active", flagSummary: "Unusual frequency", flags: flagged, pattern: { byProvider: 42, average: 18, status: "Above normal range" } },
    { id: 8, rx: "RX-20348", patient: "Neha Sharma", provider: "Dr. Arjun Shah", issued: "14 Mar 2026", medication: "High-dose Antibiotics", status: "Active", flagSummary: "Unusual frequency", flags: flagged, pattern: { byProvider: 42, average: 18, status: "Above normal range" } },
];

export const getPrescription = (id) =>
    prescriptions.find((p) => String(p.id) === String(id)) || prescriptions[1];
