// ---- Table columns: width is each column's share of the full table (the Figma table is wider than its card and scrolls sideways) ----
export const adminUserColumns = [
    { label: "Admin Name", width: "w-[18.4%]" },
    { label: "Email", width: "w-[17.7%]" },
    { label: "Role", width: "w-[18.4%]" },
    { label: "Status", width: "w-[18.4%]" },
    { label: "Last Active", width: "w-[13.8%]" },
    { label: "Actions", width: "w-[13.3%]" },
];

// ---- Admin user rows ----
export const adminUsers = [
    { id: 1, name: "Priya Shah", email: "priya@param.com", role: "Compliance Admin", status: "Active", lastActive: "2 hours ago" },
    { id: 2, name: "Priya Shah", email: "priya@param.com", role: "Compliance Admin", status: "Active", lastActive: "2 hours ago" },
    { id: 3, name: "Priya Shah", email: "priya@param.com", role: "Compliance Admin", status: "Active", lastActive: "2 hours ago" },
    { id: 4, name: "Priya Shah", email: "priya@param.com", role: "Compliance Admin", status: "Active", lastActive: "2 hours ago" },
    { id: 5, name: "Priya Shah", email: "priya@param.com", role: "Compliance Admin", status: "Active", lastActive: "2 hours ago" },
    { id: 6, name: "Priya Shah", email: "priya@param.com", role: "Compliance Admin", status: "Active", lastActive: "2 hours ago" },
    { id: 7, name: "Priya Shah", email: "priya@param.com", role: "Compliance Admin", status: "Active", lastActive: "2 hours ago" },
    { id: 8, name: "Priya Shah", email: "priya@param.com", role: "Compliance Admin", status: "Active", lastActive: "2 hours ago" },
];

// ---- Add Admin User popup: text fields (name = formik field name) ----
export const adminUserFields = [
    { name: "fullName", label: "Full Name:", placeholder: "Enter full name", type: "text" },
    { name: "email", label: "Email Address", placeholder: "Enter Email Address", type: "email" },
];

// ---- Add Admin User popup: roles in the Assign Role dropdown (only Compliance Admin is in the Figma, the others are examples) ----
export const adminRoles = ["Compliance Admin", "Super Admin", "Support Admin", "Billing Admin"];

// ---- Add Admin User popup: starting values of the form ----
export const adminUserInitialValues = {
    fullName: "",
    email: "",
    role: "Compliance Admin",
    note: "",
};

// ---- Admin User View: the permission rows (key = id used by the page state) ----
export const adminUserPermissions = [
    { key: "providerManagement", label: "Provider Management" },
    { key: "patientManagement", label: "Patient Management" },
    { key: "complianceModule", label: "Compliance Module" },
    { key: "billingPayments", label: "Billing & Payments" },
    { key: "auditLogs", label: "Audit Logs" },
    { key: "supportTickets", label: "Support Tickets" },
];

// ---- Admin User View: starting permission values of the Figma example (true = Yes) ----
export const adminUserDefaultAccess = {
    providerManagement: true,
    patientManagement: true,
    complianceModule: false,
    billingPayments: false,
    auditLogs: false,
    supportTickets: false,
};

// ---- Admin User View: finds one admin by id (falls back to the Figma example so the page never breaks) ----
export const getAdminUserDetails = (id) => {
    const user = adminUsers?.find((item) => String(item?.id) === String(id));

    return {
        id: user?.id ?? id,
        name: user?.name ?? "Aarav Patel",
        email: user?.email ?? "aarav@param.com",
        role: user?.role ?? "Compliance Admin",
        status: user?.status ?? "Active",
        lastActive: user?.lastActive ?? "2 Hours Ago",
    };
};

export const deactivateAdminContent = {
    title: "Deactivate Admin",
    text: "This admin will lose access to the system and will not be able to perform any actions",
    confirmLabel: "Deactivate",
    cancelLabel: "Cancel",
};