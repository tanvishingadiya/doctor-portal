/**
 * DoctorData.js  (Doctor portal)
 * ---------------------------------------------------------------------------
 * Shared static data for the doctor portal layout:
 *  - doctorMenu    : sidebar links (also used by the top bar to get page titles)
 *  - doctorProfile : the logged-in doctor shown in the top bar (mock until API)
 */

import dashboardIcon from "../../assets/icons/doctor/dashboard.svg";
import appointmentsIcon from "../../assets/icons/doctor/appointments.svg";
import lobbyIcon from "../../assets/icons/doctor/virtual.svg";
import scheduleIcon from "../../assets/icons/doctor/schedule.svg";
import patientsIcon from "../../assets/icons/doctor/patient.svg";
import prescriptionsIcon from "../../assets/icons/doctor/prescriptions.svg";
import reportsIcon from "../../assets/icons/doctor/report.svg";
import messagesIcon from "../../assets/icons/doctor/messages.svg";
import billingIcon from "../../assets/icons/doctor/billing.svg";
import supportIcon from "../../assets/icons/doctor/support.svg";
import profileIcon from "../../assets/icons/doctor/profile.svg";

import doctorAvatar from "../../assets/images/doctor/standard_doctor_avatar.png";

/* Sidebar menu                                                         */
export const doctorMenu = [
    { name: "Dashboard", title: "Dashboard", path: "/doctor/dashboard", icon: dashboardIcon },
    { name: "Appointments", title: "Appointments", path: "/doctor/appointments", icon: appointmentsIcon },
    { name: "Virtual lobby", title: "Virtual lobby", path: "/doctor/virtuallobby", icon: lobbyIcon },
    { name: "Schedule", title: "Schedule", path: "/doctor/schedule", icon: scheduleIcon },
    { name: "Patients", title: "Patients", path: "/doctor/patients", icon: patientsIcon },
    { name: "Prescriptions", title: "Prescriptions", path: "/doctor/prescriptions", icon: prescriptionsIcon },
    { name: "Report & Analytics", title: "Report & Analytics", path: "/doctor/report-analytics", icon: reportsIcon },
    { name: "Messages", title: "Messages", path: "/doctor/messages", icon: messagesIcon },
    { name: "Billing", title: "Billing", path: "/doctor/billing", icon: billingIcon },
    { name: "Support", title: "Support", path: "/doctor/support", icon: supportIcon },
    { name: "Profile", title: "Profile", path: "/doctor/profile", icon: profileIcon },
];

/* Logged-in doctor (mock) - replace with auth store / API later        */
export const doctorProfile = {
    name: "Aarav Shah",
    role: "Doctor",
    avatar: doctorAvatar,
};
