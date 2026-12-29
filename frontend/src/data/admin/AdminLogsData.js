// filter tabs above the table
export const logTabs = [
  "All",
  "Admin Actions",
  "Provider Actions",
  "Billing Actions",
  "Suspensions",
];

// dummy log rows
export const logs = [
  { id: 1, action: "Provider Approved", category: "Provider Action", user: "Priya Shah", timestamp: "10 Mar 2026, 02:30 PM", ip: "192.168.1.12" },
  { id: 2, action: "Payment Refunded", category: "Billing Action", user: "Priya Shah", timestamp: "10 Mar 2026, 02:30 PM", ip: "192.168.1.12" },
  { id: 3, action: "Provider Approved", category: "Provider Action", user: "Priya Shah", timestamp: "10 Mar 2026, 02:30 PM", ip: "192.168.1.12" },
  { id: 4, action: "Provider Approved", category: "Provider Action", user: "Priya Shah", timestamp: "10 Mar 2026, 02:30 PM", ip: "192.168.1.12" },
  { id: 5, action: "Provider Approved", category: "Provider Action", user: "Priya Shah", timestamp: "10 Mar 2026, 02:30 PM", ip: "192.168.1.12" },
  { id: 6, action: "Provider Approved", category: "Provider Action", user: "Priya Shah", timestamp: "10 Mar 2026, 02:30 PM", ip: "192.168.1.12" },
  { id: 7, action: "Provider Approved", category: "Provider Action", user: "Priya Shah", timestamp: "10 Mar 2026, 02:30 PM", ip: "192.168.1.12" },
  { id: 8, action: "Payment Refunded", category: "Billing Action", user: "Priya Shah", timestamp: "10 Mar 2026, 02:30 PM", ip: "192.168.1.12" },
];

// dummy details shown in the side panel, same for every row
export const auditLogDetails = [
  { label: "Audit Log Details:", value: "Provider Approved" },
  { label: "Category:", value: "Provider Action" },
  { label: "Admin User:", value: "Priya Shah" },
  { label: "Role:", value: "Compliance Admin" },
  { label: "Date & Time:", value: "10 Mar 2026, 02:30 PM" },
  { label: "IP Address:", value: "192.168.1.12" },
  { label: "Platform:", value: "Web" },
  { label: "Provider:", value: "Dr. Arjun Shah" },
  { label: "License ID:", value: "LIC-20358" },
  { label: "Previous Status:", value: "Pending" },
  { label: "Updated Status:", value: "Verified" },
];