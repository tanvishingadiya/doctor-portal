import {
  Navigate,
  Routes,
  Route,
} from "react-router-dom";

import PatientLayout from "../layout/patient/PatientLayout";
import Dashboard from "../pages/patient/dashboard/DashboardPage";
import Appointments from "../pages/patient/appointments/Appointment";
import AppointmentDetails from "../components/patient/appointments/details/AppointmentDetails";
import Messages from "../pages/patient/messages/Messages";
import MyHealth from "../pages/patient/MyHealth";
import Records from "../pages/patient/records/Records";
import Devices from "../pages/patient/devices/Devices";
import Community from "../pages/patient/community/CommunityFeed";
import Billing from "../pages/patient/billing/InsuranceBilling";
import InvoiceDetails from "../components/patient/billing/InvoiceDetails";
import Dependents from "../pages/patient/dependents/Dependents";
import Preferences from "../pages/patient/preferences/Preferences";
import Measurements from "../pages/patient/preferences/Measurements";
import ActivityBodyMetrics from "../pages/patient/preferences/ActivityBodyMetrics";
import BodyWeight from "../pages/patient/preferences/BodyWeight";
import NutritionIntake from "../pages/patient/preferences/NutritionIntake";
import EnergyConsumed from "../pages/patient/preferences/EnergyConsumed";
import FitnessHealth from "../pages/patient/preferences/FitnessHealth";
import RespiratoryRate from "../pages/patient/preferences/RespiratoryRate";
import QuickActions from "../pages/patient/quickactions/QuickActions";
import Profile from "../pages/patient/profile/Profile";
import Notification from "../pages/patient/notificaton/Notification";
import Doctor from "../pages/patient/doctor/Doctor";
import PostDetail from "../pages/patient/community/PostDetail";
import FeaturedGroups from "../pages/patient/community/FeaturedGroups";
import GroupDetail from "../pages/patient/community/GroupDetail";
import Blogs from "../pages/patient/community/Blogs";
import BlogDetail from "../pages/patient/community/BlogDetail";
import AddPost from "../pages/patient/community/AddPost";
import MyPostDetail from "../pages/patient/community/MyPostDetail";
import EditPost from "../pages/patient/community/EditPost";
import Help from "../pages/patient/help/Help";
import FAQs from "../pages/patient/help/FAQs";
import RaiseTicket from "../pages/patient/help/RaiseTicket";
import ChatSupport from "../pages/patient/help/ChatSupport";
import ContactUs from "../pages/patient/help/ContactUs";

// Define patient navigation routes
const PatientNavigation = () => {
  return (
    <Routes>
      <Route element={<PatientLayout />}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />

        {/* Appointment routes */}
        <Route path="appointments" element={<Appointments />} />
        <Route path="appointments/:id" element={<AppointmentDetails />} />
        <Route path="appointments/:id/:tab" element={<AppointmentDetails />} />

        {/* Doctor routes */}
        <Route path="doctors" element={<Doctor />} />
        <Route path="doctors/list" element={<Doctor />} />
        <Route path="doctors/:id" element={<Doctor />} />
        <Route path="doctors/*" element={<Navigate to="/patient/doctors" replace />} />

        <Route path="messages" element={<Messages />} />
        <Route path="my-health" element={<MyHealth />} />
        <Route path="records" element={<Records />} />
        <Route path="devices" element={<Devices />} />

        {/* Community routes */}
        <Route path="community" element={<Community />} />
        <Route path="community/featured-groups" element={<FeaturedGroups />} />
        <Route path="community/groupDetail/:id" element={<GroupDetail />} />
        <Route path="community/blogs" element={<Blogs />} />
        <Route path="community/blog/:id" element={<BlogDetail />} />
        <Route path="community/post/new" element={<AddPost />} />
        <Route path="community/post/:id" element={<PostDetail />} />
        <Route path="community/my-post/:id" element={<MyPostDetail />} />
        <Route path="community/my-post/edit/:id" element={<EditPost />} />

        {/* Billing routes */}
        <Route path="insurance-billing" element={<Billing />} />
        <Route path="insurance-billing/invoice/:invoiceNo" element={<InvoiceDetails />} />

        <Route path="dependents" element={<Dependents />} />

        {/* Preferences routes */}
        <Route path="preferences" element={<Preferences />} />
        <Route path="preferences/measurements" element={<Measurements />} />
        <Route path="preferences/activity" element={<ActivityBodyMetrics />} />
        <Route path="preferences/activity/body-weight" element={<BodyWeight />} />
        <Route path="preferences/nutrition" element={<NutritionIntake />} />
        <Route path="preferences/nutrition/energy-consumed" element={<EnergyConsumed />} />
        <Route path="preferences/fitness" element={<FitnessHealth />} />
        <Route path="preferences/fitness/respiratory-rate" element={<RespiratoryRate />} />

        {/* Quick Actions routes */}
        <Route path="quick-actions" element={<QuickActions />} />
        <Route path="records/upload-report" element={<QuickActions />} />

        {/* Help routes */}
        <Route path="help" element={<Help />} />
        <Route path="help/faqs" element={<FAQs />} />
        <Route path="help/raise-ticket" element={<RaiseTicket />} />
        <Route path="help/chat-support" element={<ChatSupport />} />
        <Route path="help/contact-us" element={<ContactUs />} />

        <Route path="profile" element={<Profile />} />
        <Route path="notifications" element={<Notification />} />
        <Route path="logout" element={<Navigate to="/login" replace />} />
      </Route>
    </Routes>
  );
};

export default PatientNavigation;