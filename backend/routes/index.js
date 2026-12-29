const express = require("express");
const router = express.Router();

// Authentication
router.use("/auth", require("../api/auth/auth.route"));

// Unified Profile (all authenticated portals)
router.use("/profile", require("../api/profile/profile.route"));

// Admin portal
router.use("/admin/files", require("../api/admin/files/files.route"));
router.use("/admin/providers", require("../api/admin/providers/providers.route"));
router.use("/admin/patients", require("../api/admin/patients/patients.route"));
router.use("/admin/appointments", require("../api/admin/appointments/appointments.route"));
router.use("/admin/prescriptions", require("../api/admin/prescriptions/prescriptions.route"));
router.use("/admin/community", require("../api/admin/community/community.route"));
router.use("/admin/logs", require("../api/admin/logs/logs.route"));
router.use("/admin/users", require("../api/admin/users/users.route"));
router.use("/admin/support-tickets", require("../api/support/support-tickets/support-tickets.route"));
router.use("/admin/profile", require("../api/profile/profile.route"));
router.use("/admin/billing", require("../api/admin/billing/billing.route"));
router.use("/admin/compliance", require("../api/admin/compliance/compliance.route"));
router.use("/admin/notifications", require("../api/admin/notifications/notifications.route"));
router.use("/admin/settings", require("../api/admin/settings/settings.route"));
router.use("/admin/dashboard", require("../api/admin/dashboard/dashboard.route"));
router.use("/admin/reports", require("../api/admin/reports/reports.route"));

// Doctor portal
router.use("/doctor/dashboard", require("../api/doctor/dashboard/dashboard.route"));
router.use("/doctor/profile", require("../api/doctor/profile/doctorProfile.route"));
router.use("/doctor/support", require("../api/doctor/support/doctorSupport.route"));
router.use("/doctor/appointment", require("../api/doctor/appointment/appointment.route"));
router.use("/doctor/prescription", require("../api/doctor/prescription/prescription.route"));
router.use("/doctor/schedule", require("../api/doctor/schedule/schedule.route"));
router.use("/doctor/messages", require("../api/doctor/messages/message.route"));
router.use("/patient/messages", require("../api/doctor/messages/message.route"));
router.use("/doctor/patients", require("../api/doctor/patients/patient.route"));
router.use("/doctor/billing", require("../api/doctor/billing/billing.route"));
router.use("/doctor/notifications", require("../api/doctor/notification/notification.route"));
router.use("/doctor/lobby", require("../api/doctor/lobby/lobby.route"));
router.use("/doctor/reports", require("../api/doctor/report/report.route"));

// Patient routes
router.use("/appointments", require("../api/patient/appointment/appointment.route"));
router.use("/records", require("../api/patient/records/records.route"));
router.use("/patient/help", require("../api/patient/help/help.route"));
router.use("/patient/quick-actions", require("../api/patient/quickactions/quickactions.route"));
router.use("/patient/doctors", require("../api/patient/doctor/doctor.route"));
router.use("/patient/profile", require("../api/patient/profile/profile.route"));
router.use("/community", require("../api/patient/community/community.route"));

// Support routes
router.use("/support/notifications", require("../api/support/notifications/notifications.route"));
router.use("/support", require("../api/support/support/support.route"));

module.exports = router;
