// -------------------------------------------------------- All imports ----------------------------------------------------//
import { Routes, Route, Navigate } from "react-router-dom";
import SupportLayout from "../layout/support/SupportLayout";
import SupportTickets from "../pages/support/supporttickets/SupportTickets";
import TicketDetail from "../pages/support/supporttickets/TicketDetail";
import MyTickets from "../pages/support/mytickets/MyTickets.jsx";
import MyDetails from "../pages/support/mytickets/MyDetails.jsx";
import NotificationsPage from "../pages/support/notifications/Notifications_page";
import Profile from "../pages/support/profile/Profile.jsx";

const SupportNavigation = () => {
  return (
    <Routes>
    
      <Route element={<SupportLayout />}>

        {/* ----------------------------------------------- Default Redirect ----------------------------------------------- */}
        <Route index element={<Navigate to="my-tickets" replace />} />

        {/* ----------------------------------------------- Support Tickets Routes ----------------------------------------------- */}
        <Route path="tickets" element={<SupportTickets />} />
        <Route path="tickets/:id" element={<TicketDetail />} />

        {/* ----------------------------------------------- My Tickets Routes ----------------------------------------------- */}
        <Route path="my-tickets" element={<MyTickets />} />
        <Route path="my-tickets/:ticketId" element={<MyDetails />} />

        {/* ----------------------------------------------- Notifications Route ----------------------------------------------- */}
        <Route path="notifications" element={<NotificationsPage />} />

        {/* ----------------------------------------------- Profile Route ----------------------------------------------- */}
        <Route path="profile" element={<Profile />} />

      </Route>
    </Routes>
  );
};

export default SupportNavigation;