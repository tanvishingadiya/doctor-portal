// -------------------------------------------------------- All imports ----------------------------------------------------//
import topBellIcon from "../../assets/icons/support/topbell_icon.svg";
import notiMessageIcon from "../../assets/icons/support/notimessage_icon.svg";
import hamburgerIcon from "../../assets/icons/support/hamburger_icon.svg";
import doctorPhoto from "../../assets/images/doctor/male.png";

const SupportHeader = ({ title = "Support Tickets", onMenuToggle }) => {
  return (
    <header className="w-full h-16 sm:h-20 lg:h-24 bg-wash-me/[0.24] border-b-2 border-lilac-murmur px-3 sm:px-6 lg:px-8 flex items-center justify-between font-poppins">

      {/* ----------------------------------------------- Left Section: Menu & Page Title ----------------------------------------------- */}
      <div className="flex items-center gap-2 sm:gap-4">
        {/* Toggles mobile sidebar navigation; hidden on large screens */}
        <button
          type="button"
          onClick={onMenuToggle}
          className="lg:hidden p-1.5 rounded-lg hover:bg-child-of-light cursor-pointer"
        >
          <img src={hamburgerIcon} alt="Menu" className="w-5 h-5 object-contain" />
        </button>

        {/* Displays active page heading passed from parent */}
        <h1 className="text-lg sm:text-2xl lg:text-3xl font-semibold text-black truncate">
          {title}
        </h1>
      </div>

      {/* ----------------------------------------------- Right Section: Icons & User Profile ----------------------------------------------- */}
      <div className="flex items-center gap-3 sm:gap-6 lg:gap-8">

        {/* Opens messages view */}
        <button
          type="button"
          className="w-5 h-5 sm:w-6 sm:h-6 lg:w-7 lg:h-7 cursor-pointer shrink-0"
        >
          <img src={notiMessageIcon} alt="Messages" className="w-full h-full object-contain" />
        </button>

        {/* Opens notifications/alerts */}
        <button
          type="button"
          className="w-5 h-5 sm:w-6 sm:h-6 lg:w-7 lg:h-7 cursor-pointer shrink-0"
        >
          <img src={topBellIcon} alt="Alerts" className="w-full h-full object-contain" />
        </button>

        {/* Displays logged-in user's name, role, and circular avatar */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Hides name and role text on extra-small screens to save header space */}
          <div className="text-right hidden sm:block">
            <p className="text-xs sm:text-sm lg:text-base font-medium text-black leading-tight">
              Aarav Shah
            </p>
            <p className="text-[10px] sm:text-xs text-dim-grey leading-tight font-lato">
              Doctor
            </p>
          </div>

          <div className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 rounded-full overflow-hidden shrink-0 border border-bellflower-blue">
            <img src={doctorPhoto} alt="Aarav Shah" className="w-full h-full object-cover" />
          </div>
        </div>

      </div>
    </header>
  );
};

export default SupportHeader;