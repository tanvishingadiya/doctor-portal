// -------------------------------------------------------- All Imports ---------------------------------------------------- //
import { communitySidebars } from "../../../data/admin/AdminCommunityData.js";
import CommunityButton from "./CommunityButton.jsx";
import crossIcon from "../../../assets/icons/admin/side_cross_icon.svg";
import previewIcon from "../../../assets/icons/admin/community_sidebar_icon.svg";

// -------------------------------------------------------- Component ---------------------------------------------------- //

// Side panel opens from the right and closes when clicking the cross icon or outside on the backdrop
const CommunitySidebar = ({ tab, onClose, onOpenPopup }) => {
  // Get the sidebar content for the currently selected tab
  const sidebar = communitySidebars[tab];

  return (
    // Dark overlay backdrop: clicking outside the panel triggers onClose
    <div
      onClick={onClose}
      className="fixed top-16 768:top-20 1024:top-[100px] 1920:top-[90px] inset-x-0 bottom-0 z-30 bg-black/30"
    >
      {/* Sidebar drawer: stops click propagation so clicking inside does not close the panel */}
      <aside
        onClick={(e) => e.stopPropagation()}
        className="fixed top-16 768:top-20 1024:top-[100px] 1920:top-[90px] bottom-0 right-0 w-full sm:w-[72%] md:w-[60%] lg:w-[45%] xl:w-[36%] 2xl:w-[460px] bg-white border-l border-ghost px-4 py-6 sm:px-[18px] sm:py-[34px] overflow-y-auto flex flex-col justify-between gap-10 transition-transform duration-300 starting:translate-x-full"
      >
        {/* ----------------------------------------------- Top Content & Details ----------------------------------------------- */}

        <div className="flex flex-col gap-[52px]">
          {/* Header title with the close cross icon on the right */}
          <div className="relative">
            <h2 className="pr-10 font-lato font-semibold text-2xl sm:text-[35px] leading-5 text-ink-black">
              {sidebar.title}
            </h2>
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                onClose();
              }}
              className="absolute right-0 top-1/2 -translate-y-1/2 w-[30px]"
            >
              <img src={crossIcon} alt="Close" className="w-full" />
            </a>
          </div>

          {/* Detail rows: field label on the left, corresponding value on the right */}
          <div className="flex flex-col gap-[15px] font-poppins">
            {sidebar.details.map((item) => (
              <div key={item.label} className="flex flex-col gap-[15px]">
                <div className="flex items-start">
                  <span className="w-[37%] shrink-0 text-[18px] leading-[27px] text-black">{item.label}</span>
                  <span className="flex-1 min-w-0 break-words font-medium text-xl leading-[30px] text-black">{item.value}</span>
                </div>
                {/* Optional content preview box shown under the value when available */}
                {item.preview && (
                  <div className="ml-[37%] w-[60%] rounded-lg bg-snowbank px-4 pt-14 pb-24 flex flex-col items-center gap-[7px]">
                    <img src={previewIcon} alt="Preview" className="w-[41px]" />
                    <span className="font-medium text-[15px] leading-5 text-kettleman text-center">Content Preview</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* ----------------------------------------------- Bottom Action Buttons ----------------------------------------------- */}

        {/* Action buttons positioned at the bottom of the drawer */}
        <div className="flex flex-col gap-[22px]">
          {sidebar.topButton && (
            <CommunityButton look={sidebar.topButton.variant} onClick={() => onOpenPopup(sidebar.topButton.popup)} className="w-full">
              {sidebar.topButton.label}
            </CommunityButton>
          )}
          {/* Bottom button row: shares width equally if two buttons exist, or centers a single button */}
          <div className="flex gap-[22px]">
            {sidebar.buttons.map((button) => (
              <CommunityButton
                key={button.label}
                look={button.variant}
                onClick={() => onOpenPopup(button.popup)}
                className={sidebar.buttons.length > 1 ? "flex-1" : "mx-auto px-14"}
              >
                {button.label}
              </CommunityButton>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
};

export default CommunitySidebar;