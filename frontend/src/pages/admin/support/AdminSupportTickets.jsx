// --- All imports --- //
import { useState } from "react";
import { initialTickets } from "../../../data/admin/AdminSupportTicketsData.js";
import AdminTicketTabs from "../../../components/admin/support/AdminTicketTabs.jsx";
import AdminTicketCards from "../../../components/admin/support/SupportCard.jsx";
import AdminTicketInfo from "../../../components/admin/support/AdminTicketInfo.jsx";
import AdminAssignPopup from "../../../components/modal/AdminAssignPopupModal.jsx";
import AdminRespondPopup from "../../../components/modal/AdminRespondPopupModal.jsx";
import AdminUpdateStatusPopup from "../../../components/modal/AdminUpdatestatusPopupModal.jsx";

const AdminSupportTickets = () => {
    // --- Drawer & Modal States --- //
    const [showInfo, setShowInfo] = useState(false);
    const [openModal, setOpenModal] = useState("");

    return (
        <div className="min-h-screen bg-white flex font-poppins">
            {/* --- Main Content: Tabs & Cards (clicking outside the sidebar closes the drawer) --- */}
            <div
                onClick={() => setShowInfo(false)}
                className="flex-1 min-w-0 p-2 420:p-3 640:p-4 1024:p-3"
            >
                <div className="bg-himalayan-white rounded-[16px] p-3 420:p-4 640:p-5 1024:px-7 1024:py-6 flex flex-col gap-4 640:gap-5 1024:gap-7">
                    {initialTickets.length > 0 && <AdminTicketTabs />}

                    <AdminTicketCards
                        onView={() => setShowInfo(true)}
                        onAction={(action) => setOpenModal(action)}
                    />
                </div>
            </div>

            {/* --- Right Side: Ticket Info Drawer --- */}
            {showInfo && (
                <AdminTicketInfo
                    onClose={() => setShowInfo(false)}
                    onAssign={() => setOpenModal("Assign")}
                />
            )}

            {/* --- Action Modals --- */}
            {openModal === "Assign" && <AdminAssignPopup onClose={() => setOpenModal("")} />}
            {openModal === "Respond" && <AdminRespondPopup onClose={() => setOpenModal("")} />}
            {openModal === "Update Status" && <AdminUpdateStatusPopup onClose={() => setOpenModal("")} />}
        </div>
    );
};

export default AdminSupportTickets;