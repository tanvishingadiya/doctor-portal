import userIcon from "../assets/icons/auth/user.svg";
import doctorIcon from "../assets/icons/auth/doctor.svg";
import supportIcon from "../assets/icons/auth/headphone.svg";
import adminIcon from "../assets/icons/auth/sheild.svg";

export const roles = [
    {
        key: "patient",
        title: "Patient",
        description:
            "Access your health records, book appointments, and consult doctors online anytime.",
        icon: userIcon,
        path: "/auth/patient-signin",
    },
    {
        key: "doctor",
        title: "Doctor",
        description:
            "Manage appointments, provide consultations, and monitor patient health records.",
        icon: doctorIcon,
        path: "/auth/doctor-signin",
    },
    {
        key: "support",
        title: "Support",
        description: "Assist patients, resolve queries, and provide platform guidance.",
        icon: supportIcon,
        path: "/auth/support",
    },
    {
        key: "admin",
        title: "Admin",
        description: "Manage platform operations, users, and system settings.",
        icon: adminIcon,
        path: "/auth/admin",
    },
];