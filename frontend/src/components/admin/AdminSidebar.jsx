import { NavLink } from "react-router-dom";
import logoUrl from "../../assets/icons/general/param_logo.svg";
import closeIcon from "../../assets/icons/admin/close.svg";
import { adminMenu } from "../../data/admin/AdminData";

const AdminSidebar = ({ isOpen = false, onClose = () => { } }) => {
  return (
    <>
      {/* Mobile Backdrop */}
      <button
        type="button"
        aria-label="Close navigation menu"
        onClick={onClose}
        className={`fixed inset-0 z-40 cursor-pointer bg-black/40 transition-opacity 1024:hidden ${isOpen ? "visible opacity-100" : "invisible pointer-events-none opacity-0"
          }`}
      />

      {/* Sidebar Container: Fixed logo at top, navigation scrolls */}
      <aside
        aria-label="Admin navigation"
        className={`fixed inset-y-0 left-0 z-50 flex h-full w-[80%] shrink-0 flex-col overflow-hidden bg-winter-mist font-poppins transition-[transform,visibility] duration-200 640:w-[50%] 768:w-[36%] 1024:static 1024:z-auto 1024:h-full 1024:translate-x-0 1024:visible 1024:w-[22%] 1920:w-[18%] ${isOpen ? "visible translate-x-0" : "invisible -translate-x-full"
          }`}
      >
        {/* Mobile Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close menu"
          className="absolute right-4 top-4 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-black transition-colors hover:bg-black/5 1024:hidden"
        >
          <img src={closeIcon} alt="" className="h-5 w-5" />
        </button>

        {/* Fixed Logo Container */}
        <div className="flex shrink-0 items-center justify-center px-6 pb-6 pt-12 1024:pt-8 1920:pb-20 1920:pt-12">
          <img
            src={logoUrl}
            alt="PARAM TeleMed"
            className="w-[60%] max-w-[185px] object-contain"
          />
        </div>

        {/* Scrollable Navigation Menu */}
        <nav className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto overflow-x-hidden pb-6 pl-4 640:pl-5 1024:gap-2 1024:pl-6 1920:gap-3 1920:pl-8 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {adminMenu?.map((item) => {
            const Icon = item?.icon;

            return (
              <NavLink
                key={item?.path}
                to={item?.path}
                onClick={onClose}
                end={item?.path === "/admin/dashboard"}
                className={({ isActive }) =>
                  `flex w-full h-[10%] min-h-[60px] shrink-0 cursor-pointer items-center gap-3 rounded-l-[40px] pl-4 pr-3 py-3 font-poppins text-sm transition-colors 640:pl-6 640:text-base 1024:gap-4 1024:pl-7 1024:py-3.5 1920:pl-9 1920:py-4 1920:text-xl ${isActive
                    ? "bg-poetic-green text-white"
                    : "text-black hover:bg-poetic-green/10"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {Icon && (
                      <Icon
                        aria-hidden="true"
                        className={`h-5 w-5 shrink-0 transition-colors 1024:h-6 1024:w-6 1920:h-7 1920:w-7 ${isActive ? "text-white" : "text-black"
                          }`}
                      />
                    )}
                    <span className="truncate">{item?.name}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
      </aside>
    </>
  );
};

export default AdminSidebar;