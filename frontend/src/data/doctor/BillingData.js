// Dummy invoice records for the Doctor Billing page.
// These records will be replaced with backend API data.
export const invoices = [
    {
        id: "INV-001",
        patientId: "PAT-10234",
        name: "Aman Joshi",
        age: 35,
        type: "Video call",
        amount: 500,
        status: "Pending",
        paymentMethod: "UPI",
        date: "2026-02-27",
    },
    {
        id: "INV-002",
        patientId: "PAT-10235",
        name: "Aman Joshi",
        age: 35,
        type: "Video call",
        amount: 500,
        status: "Paid",
        paymentMethod: "Card",
        date: "2026-02-27",
    },
    {
        id: "INV-003",
        patientId: "PAT-10236",
        name: "Aman Joshi",
        age: 35,
        type: "Video call",
        amount: 500,
        status: "Pending",
        paymentMethod: "Net Banking",
        date: "2026-02-27",
    },
    {
        id: "INV-004",
        patientId: "PAT-10237",
        name: "Aman Joshi",
        age: 35,
        type: "Video call",
        amount: 500,
        status: "Refunded",
        paymentMethod: "Card",
        date: "2026-02-26",
    },
    {
        id: "INV-005",
        patientId: "PAT-10238",
        name: "Aman Joshi",
        age: 35,
        type: "Video call",
        amount: 500,
        status: "Paid",
        paymentMethod: "UPI",
        date: "2026-02-27",
    },
    {
        id: "INV-006",
        patientId: "PAT-10239",
        name: "Aman Joshi",
        age: 35,
        type: "Video call",
        amount: 500,
        status: "Failed",
        paymentMethod: "Net Banking",
        date: "2026-02-26",
    },
    {
        id: "INV-007",
        patientId: "PAT-10240",
        name: "Aman Joshi",
        age: 35,
        type: "Video call",
        amount: 500,
        status: "Pending",
        paymentMethod: "UPI",
        date: "2026-02-25",
    },
];

// Dummy information displayed on the Billing Details page.
// This information will be replaced with the selected invoice's API data.
export const invoiceDetailsMock = {
    contactNumber: "+91 XXXXXXX45",
    email: "amanjoshi6@gmail.com",

    // Billing amount breakdown.
    breakdown: {
        fee: 500,
        discount: 0,
        gst: 50,
        total: 550,
        netEarnings: 420,
    },

    // Payout and settlement details.
    payout: {
        status: "Settled",
        date: "2026-02-28",
        settlementId: "SETT-9988",
    },

    // Consultation details.
    consultation: {
        id: "CONS-5678",
        type: "Video call",
        doctor: "Dr. Amit Patel",
        date: "2026-02-28",
        time: "11:00 AM",
        duration: "30 minutes",
    },

    // Payment transaction details.
    payment: {
        method: "UPI",
        date: "2026-02-28",
        time: "11:00 AM",
        transactionId: "TXN845739",
        source: "Online",
    },
};