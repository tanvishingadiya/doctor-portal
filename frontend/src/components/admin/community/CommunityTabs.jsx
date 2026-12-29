// -------------------------------------------------------- All Imports ---------------------------------------------------- //
import { communityTabs } from "../../../data/admin/AdminCommunityData.js";

// -------------------------------------------------------- Component ---------------------------------------------------- //

// Four tab buttons: scrolls horizontally on smaller screens.
const CommunityTabs = ({ activeTab, onChange }) => {
  return (
    // Scrollbar is hidden visually while keeping horizontal swipe/scroll active on compact viewports
    <div className="flex w-full items-center gap-3 overflow-x-auto pb-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden xl:grid xl:grid-cols-4 xl:gap-4">
      {communityTabs.map((tab) => (
        // Highlights the active tab with a light blue background; inactive tabs stay white with a subtle hover state
        <button
          type="button"
          key={tab.key}
          onClick={() => onChange(tab.key)}
          className={`shrink-0 cursor-pointer rounded-[14px] border border-bellflower-blue px-5 py-3.5 text-center font-poppins text-base whitespace-nowrap text-black transition-colors xl:w-full ${activeTab === tab.key ? "bg-soothing-baby-blue font-medium" : "bg-white hover:bg-wash-me"
            }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
};

export default CommunityTabs;