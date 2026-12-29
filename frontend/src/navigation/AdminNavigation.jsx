// ----------------------------------------------------------------- All Imports ----------------------------------------------------------------- //

import { Routes, Route, Navigate } from 'react-router-dom'
import AdminLayout from '../layout/admin/AdminLayout'
import AdminDashboard from '../pages/admin/dashboard/AdminDashboard'
import AdminProviders from '../pages/admin/providers/AdminProviders'
import AdminAddProvider from '../pages/admin/providers/AdminAddProvider'
import AdminProviderDetails from '../pages/admin/providers/AdminProviderDetails'
import AdminPatients from '../pages/admin/patients/AdminPatients'
import AdminPatientDetails from '../pages/admin/patients/AdminPatientDetails'
import AdminAddPatient from '../pages/admin/patients/AdminAddPatient'
import AdminPrescriptions from '../pages/admin/prescriptions/AdminPrescriptions'
import AdminPrescriptionDetails from '../pages/admin/prescriptions/AdminPrescriptionDetails'
import AdminAppointments from '../pages/admin/appointments/AdminAppointments'
import AdminBilling from '../pages/admin/billing/AdminBilling'
import AdminSupportTickets from '../pages/admin/support/AdminSupportTickets.jsx'
import AdminCommunity from '../pages/admin/community/AdminCommunity.jsx'
import AdminNotifications from '../pages/admin/notifications/AdminNotifications'
import AdminReports from '../pages/admin/reports/AdminReports'
import AdminCompliances from '../pages/admin/compliance/AdminCompliances'
import AdminConsentLogs from '../pages/admin/compliance/AdminConsentLogs'
import AdminExpiryTracking from '../pages/admin/compliance/AdminExpiryTracking'
import AdminAuditLogs from '../pages/admin/compliance/AdminAuditLogs'
import AdminLogs from "../pages/admin/adminlogs/Adminlogs.jsx";
import AdminSetting from "../pages/admin/setting/AdminSetting.jsx";
import AdminUsers from "../pages/admin/AdminUser/AdminUsers";
import AdminUserView from "../pages/admin/AdminUser/AdminUserView";
import Profile from '../pages/admin/profile/Profile.jsx'
import RequireAdmin from './RequireAdmin'

const AdminNavigation = () => {
        return (
                <Routes>
                        <Route element={<RequireAdmin />}>
                        <Route element={<AdminLayout />}>

                                {/* ----------------------------------------------------------------- Default ----------------------------------------------------------------- */}
                                <Route index element={<Navigate to="dashboard" replace />} />

                                {/* ----------------------------------------------------------------- Dashboard ----------------------------------------------------------------- */}
                                <Route path="dashboard" element={<AdminDashboard />} />


                                {/* ----------------------------------------------------------------- Providers ----------------------------------------------------------------- */}
                                <Route path="providers" element={<AdminProviders />} />
                                <Route path="providers/add" element={<AdminAddProvider />} />
                                <Route path="providers/:id" element={<AdminProviderDetails />} />

                                {/* ----------------------------------------------------------------- Patients ----------------------------------------------------------------- */}
                                <Route path="patients" element={<AdminPatients />} />
                                <Route path="patients/add" element={<AdminAddPatient />} />
                                <Route path="patients/:id" element={<AdminPatientDetails />} />


                                {/* ----------------------------------------------------------------- Appointments ----------------------------------------------------------------- */}
                                <Route path="appointments" element={<AdminAppointments />} />
                                <Route path="appointments/:id" element={<AdminAppointments />} />
                                <Route path="appointments/:id/logs" element={<AdminAppointments />} />

                                {/* ----------------------------------------------------------------- Prescriptions ----------------------------------------------------------------- */}
                                <Route path="prescriptions" element={<AdminPrescriptions />} />
                                <Route path="prescriptions/:id" element={<AdminPrescriptionDetails />} />

                                {/* ----------------------------------------------------------------- Support Tickets ----------------------------------------------------------------- */}
                                <Route path="support-tickets" element={<AdminSupportTickets />} />

                                {/* ----------------------------------------------------------------- Logs ----------------------------------------------------------------- */}
                                <Route path="logs" element={<AdminLogs />} />

                                {/* ----------------------------------------------------------------- Profile  & Settings ----------------------------------------------------------------- */}
                                <Route path="profile" element={<Profile />} />
                                <Route path="settings" element={<AdminSetting />} />

                                { /* ----------------------------------------------------------------- Notifications ----------------------------------------------------------------- */}
                                <Route path="notifications" element={<AdminNotifications />} />



                                {/* ----------------------------------------------------------------- Billing ----------------------------------------------------------------- */}
                                <Route path="billing" element={<AdminBilling />} />


                                {/* ----------------------------------------------------------------- Community ----------------------------------------------------------------- */}
                                <Route path="community" element={<AdminCommunity />} />


                                {/* ----------------------------------------------------------------- Reports ----------------------------------------------------------------- */}
                                <Route path="reports" element={<AdminReports />} />

                                {/* ----------------------------------------------------------------- Compliance ----------------------------------------------------------------- */}
                                <Route path="compliance" element={<AdminCompliances />} />
                                <Route path="compliance/consent-logs" element={<AdminConsentLogs />} />
                                <Route path="compliance/expiry-tracking" element={<AdminExpiryTracking />} />
                                <Route path="compliance/audit-logs" element={<AdminAuditLogs />} />

                                {/* ----------------------------------------------------------------- Users ----------------------------------------------------------------- */}
                                <Route path="users" element={<AdminUsers />} />
                                <Route path="users/:id" element={<AdminUserView />} />

                        </Route>
                        </Route>
                </Routes>

        )
}

export default AdminNavigation
