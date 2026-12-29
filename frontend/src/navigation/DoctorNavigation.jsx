import { Routes, Route, Navigate } from "react-router-dom";

import DoctorLayout from "../layout/doctor/DoctorLayout";
import RequireDoctor from "./RequireDoctor";

// Dashboard
import Dashboard from "../pages/doctor/dashboard/Dashboard";

// Appointments
import Appointments from "../pages/doctor/appointments/Appointments";
import AppointmentRequest from "../pages/doctor/appointments/AppointmentRequest";

// Billing
import Billing from "../pages/doctor/billing/Billing";
import BillingDetails from "../pages/doctor/billing/BillingDetails";

// Virtual Lobby
import VirtualLobby from "../pages/doctor/virtuallobby/VirtualLobby";
import VideoConsultation from "../pages/doctor/virtuallobby/VideoConsultation";
import AudioConsultation from "../pages/doctor/virtuallobby/AudioConsultation";
import ChatConsultation from "../pages/doctor/virtuallobby/ChatConsultation";

// Patients
import Patients from "../pages/doctor/patients/Patient";
import AddNote from "../pages/doctor/patients/AddNote";

// Prescriptions
import Prescriptions from "../pages/doctor/prescriptions/Prescriptions";
import PrescriptionDetails from "../pages/doctor/prescriptions/PrescriptionDetails";
import Medications from "../pages/doctor/prescriptions/Medications";
import AddMedication from "../pages/doctor/prescriptions/AddMedication";
import LabTests from "../pages/doctor/prescriptions/LabTests";
import OrderLabTest from "../pages/doctor/prescriptions/OrderLabTest";
import TrackOrder from "../pages/doctor/prescriptions/TrackOrder";
import ViewReport from "../pages/doctor/prescriptions/ViewReport";

// Reports and Analytics
import ReportAnalytics from "../pages/doctor/report/ReportAnalytics";

// Messages
import Messages from "../pages/doctor/messages/Messages";

// Notifications
import Notifications from "../pages/doctor/notifications/Notifications";

// Support and Profile
import Support from "../pages/doctor/support/Support";
import Profile from "../pages/doctor/profile/Profile";

// Schedule
import Schedule from "../pages/doctor/schedule/Schedule";
import MonthlyView from "../pages/doctor/schedule/Monthlyview";
import AddAvailability from "../pages/doctor/schedule/AddAvailability";
import BlockTime from "../pages/doctor/schedule/Blocktime";
import AddException from "../pages/doctor/schedule/AddException";
import AddNow from "../pages/doctor/schedule/AddNow";

const DoctorNavigation = () => {
  return (
    <Routes>
      <Route element={<RequireDoctor />}>
      <Route element={<DoctorLayout />}>
        {/* Default doctor route */}
        <Route
          index
          element={<Navigate to="dashboard" replace />}
        />

        {/* Dashboard */}
        <Route path="dashboard" element={<Dashboard />} />

        {/* Appointments */}
        <Route path="appointments" element={<Appointments />} />
        <Route path="appointments/:appointmentId" element={<AppointmentRequest />} />

        {/* Virtual Lobby */}
        <Route path="virtuallobby" element={<VirtualLobby />} />
        <Route path="virtuallobby/video/:lobbyId" element={<VideoConsultation />} />
        <Route path="virtuallobby/audio/:lobbyId" element={<AudioConsultation />} />
        <Route path="virtuallobby/chat/:lobbyId" element={<ChatConsultation />} />

        {/* Schedule */}
        <Route path="schedule" element={<Schedule />} />
        <Route
          path="schedule/monthly"
          element={<MonthlyView />}
        />
        <Route
          path="schedule/add-availability"
          element={<AddAvailability />}
        />
        <Route
          path="schedule/block-time"
          element={<BlockTime />}
        />
        <Route
          path="schedule/add-exception"
          element={<AddException />}
        />
        <Route
          path="schedule/add-now"
          element={<AddNow />}
        />
        <Route
          path="schedule/recurring-schedule"
          element={<AddNow />}
        />

        {/* Patients */}
        <Route path="patients" element={<Patients />} />
        <Route path="patients/:patientId" element={<Patients />} />
        <Route path="add-note" element={<AddNote />} />

        {/* Prescriptions */}
        <Route path="prescriptions" element={<Prescriptions />} />
        <Route path="prescriptions/:patientId" element={<PrescriptionDetails />} />
        <Route path="prescriptions/:patientId/medications" element={<Medications />} />
        <Route path="prescriptions/:patientId/medications/add" element={<AddMedication />} />
        <Route path="prescriptions/:patientId/lab-test" element={<LabTests />} />
        <Route path="prescriptions/:patientId/lab-test/order" element={<OrderLabTest />} />
        <Route path="prescriptions/:patientId/lab-test/:orderId/track" element={<TrackOrder />} />
        <Route path="prescriptions/:patientId/lab-test/:orderId/report" element={<ViewReport />} />

        {/* Reports and Analytics */}
        <Route
          path="report-analytics"
          element={<ReportAnalytics />}
        />

        {/* Messages */}
        <Route path="messages" element={<Messages />} />

        {/* Billing */}
        <Route path="billing" element={<Billing />} />
        <Route
          path="billing/:invoiceId"
          element={<BillingDetails />}
        />

        {/* Notifications */}
        <Route
          path="notifications"
          element={<Notifications />}
        />
        <Route
          path="notifications/empty"
          element={<Notifications emptyState />}
        />

        {/* Support */}
        <Route path="support" element={<Support />} />

        {/* Profile */}
        <Route path="profile/:tab?" element={<Profile />} />

        {/* Unknown routes */}
        <Route
          path="*"
          element={<Navigate to="dashboard" replace />}
        />
      </Route>
      </Route>
    </Routes>
  );
};

export default DoctorNavigation;
