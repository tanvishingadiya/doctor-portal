// -------------------------------------------------------- All Imports ---------------------------------------------------- //
import { useState } from "react";
import CommunityTabs from "../../../components/admin/community/CommunityTabs.jsx";
import CommunityTable from "../../../components/admin/community/CommunityTable.jsx";
import CommunitySidebar from "../../../components/admin/community/CommunitySidebar.jsx";
import AdminCommunityPopupModal from "../../../components/modal/AdminCommunityPopupModal.jsx";

// -------------------------------------------------------- Main Component ---------------------------------------------------- //

const AdminCommunity = () => {
  // ---------------------------------------------------- UI Toggle States ---------------------------------------------------- //

  // Currently selected top tab ("feed" by default)
  const [activeTab, setActiveTab] = useState("feed");
  // Controls whether the right-side detail drawer is open
  const [showSidebar, setShowSidebar] = useState(false);
  // Holds the active confirmation popup type (null = popup closed)
  const [popup, setPopup] = useState(null);

  return (
    <div className="min-h-[100%] w-[100%] overflow-x-hidden bg-white p-[12px] font-poppins 640:p-[16px] 1024:px-[1px] 1024:py-[1px]">
      {/* ----------------------------------------------- Main Content Card ----------------------------------------------- */}

      <div className="flex flex-col gap-[24px] rounded-[16px] bg-himalayan-white p-[16px] 640:p-[20px] 1024:gap-[28px] 1024:px-[24px] 1024:py-[24px]">
        {/* Top category tabs */}
        <CommunityTabs activeTab={activeTab} onChange={setActiveTab} />

        {/* Data table matching the selected tab */}
        <CommunityTable tab={activeTab} onView={() => setShowSidebar(true)} onOpenPopup={setPopup} />
      </div>

      {/* ----------------------------------------------- Side Drawer & Popup ----------------------------------------------- */}

      {/* Right-side detail panel opened by clicking a row's eye icon */}
      {showSidebar && (
        <CommunitySidebar tab={activeTab} onClose={() => setShowSidebar(false)} onOpenPopup={setPopup} />
      )}

      {/* Action confirmation modal; closes both the popup and the side drawer on confirm */}
      {popup && (
        <AdminCommunityPopupModal
          type={popup}
          onClose={() => setPopup(null)}
          onConfirm={() => {
            setPopup(null);
            setShowSidebar(false);
          }}
        />
      )}
    </div>
  );
};

// -------------------------------------------------------- Export ---------------------------------------------------- //
export default AdminCommunity;