// -------------------------------------------------------- Transactions ----------------------------------------------------//
export const transactions = [
    { id: 1, transactionId: "TXN-10234", type: "Consultation Payment", patient: "Aarav Patel", provider: "Dr. Riya Mehta", amount: "₹500", status: "Successful", date: "12 Mar 2026" },
    { id: 2, transactionId: "TXN-10258", type: "Failed Payment", patient: "Neha Sharma", provider: "Dr. Arjun Shah", amount: "₹700", status: "Failed", date: "12 Mar 2026" },
    { id: 3, transactionId: "TXN-10234", type: "Consultation Payment", patient: "Utsav Patel", provider: "Dr. Riya Mehta", amount: "₹500", status: "Successful", date: "12 Mar 2026" },
    { id: 4, transactionId: "TXN-10258", type: "Failed Payment", patient: "Neha Sharma", provider: "Dr. Arjun Shah", amount: "₹700", status: "Failed", date: "12 Mar 2026" },
    { id: 5, transactionId: "TXN-10234", type: "Consultation Payment", patient: "Aarav Patel", provider: "Dr. Riya Mehta", amount: "₹500", status: "Successful", date: "12 Mar 2026" },
    { id: 6, transactionId: "TXN-10258", type: "Failed Payment", patient: "Neha Sharma", provider: "Dr. Arjun Shah", amount: "₹700", status: "Failed", date: "12 Mar 2026" },
    { id: 7, transactionId: "TXN-10258", type: "Failed Payment", patient: "Neha Sharma", provider: "Dr. Arjun Shah", amount: "₹700", status: "Failed", date: "12 Mar 2026" },
    { id: 8, transactionId: "TXN-10258", type: "Failed Payment", patient: "Neha Sharma", provider: "Dr. Arjun Shah", amount: "₹700", status: "Failed", date: "12 Mar 2026" },
];

// -------------------------------------------------------- Invoice Logs ----------------------------------------------------//
export const invoiceLogs = [
    { id: 1, title: "Log 1", event: "Invoice Generated", timestamp: "12 Mar 2026, 10:02 AM", status: "Successful" },
    { id: 2, title: "Log 2", event: "Invoice Generated", timestamp: "12 Mar 2026, 10:02 AM", status: "Successful" },
];

// -------------------------------------------------------- Provider Payouts ----------------------------------------------------//
export const payouts = [
    { id: 1, provider: "Dr. Riya Mehta", earnings: "₹25,000", pendingPayout: "₹8,000", settlementStatus: "Pending", amount: "₹500" },
    { id: 2, provider: "Dr. Riya Mehta", earnings: "₹25,000", pendingPayout: "₹8,000", settlementStatus: "Pending", amount: "₹500" },
    { id: 3, provider: "Dr. Arjun Shah", earnings: "₹40,000", pendingPayout: "₹0", settlementStatus: "Settled", amount: "₹500" },
    { id: 4, provider: "Dr. Riya Mehta", earnings: "₹25,000", pendingPayout: "₹8,000", settlementStatus: "Pending", amount: "₹500" },
    { id: 5, provider: "Dr. Arjun Shah", earnings: "₹40,000", pendingPayout: "₹0", settlementStatus: "Settled", amount: "₹500" },
    { id: 6, provider: "Dr. Arjun Shah", earnings: "₹40,000", pendingPayout: "₹0", settlementStatus: "Settled", amount: "₹500" },
    { id: 7, provider: "Dr. Riya Mehta", earnings: "₹25,000", pendingPayout: "₹8,000", settlementStatus: "Pending", amount: "₹500" },
    { id: 8, provider: "Dr. Arjun Shah", earnings: "₹40,000", pendingPayout: "₹0", settlementStatus: "Settled", amount: "₹500" },
];

// -------------------------------------------------------- Insurance Claims ----------------------------------------------------//
export const claims = [
    { id: 1, claimId: "TXN-10234", patient: "Aarav Patel", provider: "Dr. Riya Mehta", amount: "₹500", status: "Successful", date: "12 Mar 2026", claimNumber: "CLM-20341", claimStatus: "Processing", claimAmount: "₹1,200" },
    { id: 2, claimId: "TXN-10234", patient: "Neha Sharma", provider: "Dr. Riya Mehta", amount: "₹500", status: "Rejected", date: "12 Mar 2026", claimNumber: "CLM-20341", claimStatus: "Processing", claimAmount: "₹1,200" },
    { id: 3, claimId: "TXN-10234", patient: "Neha Sharma", provider: "Dr. Riya Mehta", amount: "₹500", status: "Rejected", date: "12 Mar 2026", claimNumber: "CLM-20341", claimStatus: "Processing", claimAmount: "₹1,200" },
    { id: 4, claimId: "TXN-10234", patient: "Neha Sharma", provider: "Dr. Riya Mehta", amount: "₹500", status: "Rejected", date: "12 Mar 2026", claimNumber: "CLM-20341", claimStatus: "Processing", claimAmount: "₹1,200" },
    { id: 5, claimId: "TXN-10234", patient: "Aarav Patel", provider: "Dr. Riya Mehta", amount: "₹500", status: "Successful", date: "12 Mar 2026", claimNumber: "CLM-20341", claimStatus: "Processing", claimAmount: "₹1,200" },
    { id: 6, claimId: "TXN-10234", patient: "Aarav Patel", provider: "Dr. Riya Mehta", amount: "₹500", status: "Successful", date: "12 Mar 2026", claimNumber: "CLM-20341", claimStatus: "Processing", claimAmount: "₹1,200" },
    { id: 7, claimId: "TXN-10234", patient: "Neha Sharma", provider: "Dr. Riya Mehta", amount: "₹500", status: "Rejected", date: "12 Mar 2026", claimNumber: "CLM-20341", claimStatus: "Processing", claimAmount: "₹1,200" },
    { id: 8, claimId: "TXN-10234", patient: "Aarav Patel", provider: "Dr. Riya Mehta", amount: "₹500", status: "Successful", date: "12 Mar 2026", claimNumber: "CLM-20341", claimStatus: "Processing", claimAmount: "₹1,200" },
];