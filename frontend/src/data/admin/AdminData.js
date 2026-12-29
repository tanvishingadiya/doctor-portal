import DashboardIcon from "../../assets/icons/general/dashboard_icon.svg?react";
import ProvidersIcon from "../../assets/icons/admin/providers_icon.svg?react";
import PatientsIcon from "../../assets/icons/admin/patients_icon.svg?react";
import AppointmentsIcon from "../../assets/icons/admin/appointments_icon.svg?react";
import PrescriptionsIcon from "../../assets/icons/admin/prescriptions_icon.svg?react";
import ReportsIcon from "../../assets/icons/admin/reports_icon.svg?react";
import BillingIcon from "../../assets/icons/admin/billing_icon.svg?react";
import CommunityIcon from "../../assets/icons/admin/community_icon.svg?react";
import SupportIcon from "../../assets/icons/admin/support_icon.svg?react";
import ComplianceIcon from "../../assets/icons/admin/compliance_icon.svg?react";
import LogsIcon from "../../assets/icons/admin/logs_icon.svg?react";
import UserIcon from "../../assets/icons/admin/User_adminIcon.svg?react";

export const adminMenu = [
  { name: "Dashboard", path: "/admin/dashboard", icon: DashboardIcon },
  { name: "Providers", path: "/admin/providers", icon: ProvidersIcon },
  { name: "Patients", path: "/admin/patients", icon: PatientsIcon },
  { name: "Appointments", path: "/admin/appointments", icon: AppointmentsIcon },
  { name: "Prescriptions", path: "/admin/prescriptions", icon: PrescriptionsIcon },
  { name: "Reports", path: "/admin/reports", icon: ReportsIcon },
  { name: "Billing", path: "/admin/billing", icon: BillingIcon },
  { name: "Community", path: "/admin/community", icon: CommunityIcon },
  { name: "Support Tickets", path: "/admin/support-tickets", icon: SupportIcon },
  { name: "Compliance", path: "/admin/compliance", icon: ComplianceIcon },
  { name: "Logs", path: "/admin/logs", icon: LogsIcon },
  { name: "Users", path: "/admin/users", icon: UserIcon },
];

export const adminPageTitles = {
  "/admin/dashboard": "Dashboard",
  "/admin/providers": "Providers",
  "/admin/patients": "Patients",
  "/admin/appointments": "Appointments",
  "/admin/prescriptions": "Prescriptions",
  "/admin/reports": "Reports",
  "/admin/billing": "Billing",
  "/admin/community": "Community",
  "/admin/support-tickets": "Support Tickets",
  "/admin/compliance": "Compliance",
  "/admin/logs": "Logs",
  "/admin/users": "Users",
  "/admin/notifications": "Notifications",
  "/admin/admin-users": "Admin Users",
  "/admin/settings": "Settings",
  "/admin/profile": "Profile",
};