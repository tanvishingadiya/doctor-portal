// -------------------------------------------------------- All imports ----------------------------------------------------//
import { Link, useLocation } from "react-router-dom";
import myTicketsIcon from "../../assets/icons/support/mytickets_icon.svg";
import supportTicketsIcon from "../../assets/icons/support/supporttickets_icon.svg";
import calendarIcon from "../../assets/icons/support/calendar_icon.svg";
import profileIcon from "../../assets/icons/support/profile_icon.svg";
import logo from "../../assets/icons/general/param_logo.svg";

// -------------------------------------------------------- Menu Data -----------------------------------------------//
// Menu links shown in the sidebar
const menuItems = [
  { label: "My Tickets", icon: myTicketsIcon, path: "/support/my-tickets" },
  { label: "Support Tickets", icon: supportTicketsIcon, path: "/support/tickets" },
  { label: "Notifications", icon: calendarIcon, path: "/support/notifications" },
  { label: "Profile", icon: profileIcon, path: "/support/profile" },
];

// -------------------------------------------------------- Component -----------------------------------------------//
// onNavigate is used only on mobile to close the sidebar
const SupportSidebar = ({ onNavigate }) => {
  // Current page path, used to find the active menu item
  const { pathname } = useLocation();

  return (
    <div className="relative flex h-full flex-col bg-downy-fluff font-poppins">
      {/* ----------------------------------------------- Top: Logo ----------------------------------------------- */}
      {/* Logo */}
      <div className="flex justify-center pt-6 lg:pt-[50px]">
        <img src={logo} alt="Param TeleMed logo" className="w-[65%] max-w-[185px]" />
      </div>

      {/* ----------------------------------------------- Navigation Links ----------------------------------------------- */}
      {/* Menu links */}
      <nav className="mt-8 flex flex-col gap-3 pl-3 lg:mt-20 lg:gap-5 lg:pl-4">
        {menuItems.map((item) => {
          // Active when we are on this page or any page inside it
          const isActive = pathname.startsWith(item.path);

          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={onNavigate}
              className={`flex h-12 items-center gap-4 whitespace-nowrap rounded-l-full pl-6 pr-6 text-sm font-medium lg:h-20 lg:gap-[15px] lg:pl-8 lg:pr-8 lg:text-[20px] lg:leading-[30px] ${
                isActive
                  ? "bg-silver-cross text-noble-black shadow-support-card"
                  : "text-black hover:bg-silver-cross/50"
              }`}
            >
              {/* ----------------------------------------------- Icon & Label ----------------------------------------------- */}
              <img src={item.icon} alt={`${item.label} icon`} className="h-5 w-5 shrink-0 lg:h-6 lg:w-6" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
};

export default SupportSidebar;