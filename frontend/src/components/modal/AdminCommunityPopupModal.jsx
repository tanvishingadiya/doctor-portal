import { communityPopups } from "../../data/admin/AdminCommunityData.js";
import CommunityButton from "../admin/community/CommunityButton.jsx";
import removeIcon from "../../assets/icons/admin/remove_ban.svg";
import approveIcon from "../../assets/icons/admin/approve_badge.svg";
import warnIcon from "../../assets/icons/admin/warn_triangle.svg";
import suspendIcon from "../../assets/icons/admin/suspend_circle.svg";

const popupIcons = {
  remove: removeIcon,
  approve: approveIcon,
  warn: warnIcon,
  suspend: suspendIcon,
};

// popup in the centre, closes with Cancel or by clicking outside
const AdminCommunityPopupModal = ({ type, onClose, onConfirm }) => {
  const popup = communityPopups[type];

  return (
    <div onClick={onClose} className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:w-[580px] max-h-full overflow-y-auto rounded-xl bg-white px-6 py-8 sm:px-[62px] sm:py-16 flex flex-col items-center gap-[10px]"
      >
        <div className="w-full flex flex-col items-center gap-3 text-center">
          <img src={popupIcons[type]} alt="" className="w-24 sm:w-[132px]" />
          <h3 className="font-lato font-bold text-[32px] leading-[38px] text-black">{popup.title}</h3>
          <p className="font-lato italic text-lg leading-[22px] text-slate-gray">{popup.text}</p>
        </div>

        {/* message box of the warn popup */}
        {popup.hasMessage && (
          <textarea
            placeholder="Enter warning message"
            rows={3}
            className="w-full rounded-lg border border-kettleman 
 px-[27px] py-[15px] font-lato text-[22px] leading-[26px] text-black placeholder:text-dim-grey outline-none resize-none"
          />
        )}

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <CommunityButton look="cancel" size="popup" onClick={onClose}>
            Cancel
          </CommunityButton>
          <CommunityButton look={popup.confirmVariant} size="popup" onClick={onConfirm}>
            {popup.confirm}
          </CommunityButton>
        </div>
      </div>
    </div>
  );
};

export default AdminCommunityPopupModal;
