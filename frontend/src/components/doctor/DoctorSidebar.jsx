// Shared doctor navigation: menu links, active-page styling, and the mobile drawer.
import { useState } from "react";
import { NavLink } from "react-router-dom";

import doctorPortalIcon from "../../assets/icons/doctor/param_doctor_portal_icon.svg";
import doctorPortalWordmark from "../../assets/icons/doctor/param_doctor_portal_wordmark.svg";
import { doctorMenu } from "../../data/doctor/DoctorData";

const DoctorSidebar = ({ isOpen = false, onClose = () => {} }) => {
  const [logoFailed, setLogoFailed] = useState(false);

  return (
    <>
      {/* Dark overlay on small screens */}
      <button
        type="button"
        aria-label="Close navigation menu"
        onClick={onClose}
        className={`fixed inset-0 z-40 cursor-pointer bg-black/40 transition-opacity 1024:hidden ${
          isOpen
            ? "visible opacity-100"
            : "invisible pointer-events-none opacity-0"
        }`}
      />

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-full w-[74%] max-w-[18rem] min-w-0 shrink-0 flex-col overflow-hidden bg-soothing-baby-blue font-poppins transition-transform duration-200 1024:sticky 1024:top-0 1024:z-auto 1024:w-[clamp(15rem,17.65625vw,21.1875rem)] 1024:max-w-[21.1875rem] 1024:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Logo */}
        <div className="flex shrink-0 items-center justify-center px-5 pb-6 pt-16 1536:px-0 1536:pb-20 1536:pt-12.5">
          {logoFailed ? (
            <span className="font-poppins text-xl font-bold text-[#1D4795]">PARAM Doctor Portal</span>
          ) : (
            <div className="flex w-full max-w-[233px] items-center justify-between gap-[2%]">
              <img
                src={doctorPortalWordmark}
                alt="PARAM Doctor Portal"
                className="h-auto w-[64%] object-contain"
                onError={() => setLogoFailed(true)}
              />
              <img
                src={doctorPortalIcon}
                alt=""
                aria-hidden="true"
                className="h-auto w-[34%] object-contain"
                onError={() => setLogoFailed(true)}
              />
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex min-h-0 flex-1 flex-col justify-between gap-1 overflow-y-auto overflow-x-hidden pl-4 [-ms-overflow-style:none] scrollbar-none [&::-webkit-scrollbar]:hidden 640:justify-start 640:pl-5 1536:gap-5 1536:pl-8">
          {/* Menu entries and their icon assets come from the shared doctor menu data. */}
          {doctorMenu.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onClose}
              className={({ isActive }) =>
                `flex min-h-[48px] shrink-0 cursor-pointer items-center gap-3 rounded-l-full pl-4 pr-3 font-poppins text-[15px] font-medium transition-colors 640:min-h-[56px] 640:gap-[15px] 640:pl-6 640:pr-4 640:text-base 1536:min-h-[80px] 1536:pl-10 1536:pr-5 1536:text-xl ${
                  isActive
                    ? "bg-biloxi-blue text-white"
                    : "text-black hover:bg-white/60"
                }`
              }
            >
              {() => (
                <>
                  <span
                    aria-hidden="true"
                    className={`block h-5 w-5 shrink-0 bg-current 640:h-6 640:w-6 ${
                      item.path === "/doctor/patients"
                        ? "scale-[1.2]"
                        : item.path === "/doctor/profile"
                          ? "scale-[1.15]"
                          : ""
                    }`}
                    style={{
                      mask: `url("${item.icon}") center / contain no-repeat`,
                      WebkitMask: `url("${item.icon}") center / contain no-repeat`,
                    }}
                  />

                  <span className="min-w-0 truncate">{item.name}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
};

export default DoctorSidebar;
