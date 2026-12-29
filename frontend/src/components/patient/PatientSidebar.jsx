import { NavLink } from "react-router-dom";

import logoUrl from "../../assets/icons/general/param_logo.svg";
import { patientMenu } from "../../data/patient/PatientData";

const PatientSidebar = ({ isOpen = false, onClose = () => {} }) => {
  return (
    <>
      {/* Dark overlay on small screens */}
      <button
        type="button"
        aria-label="Close navigation menu"
        onClick={onClose}
        className={`fixed inset-0 z-40 cursor-pointer bg-black/40 transition-opacity lg:hidden ${
          isOpen
            ? "visible opacity-100"
            : "invisible pointer-events-none opacity-0"
        }`}
      />

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-screen w-[280px] max-w-[85vw] min-w-0 shrink-0 flex-col overflow-hidden bg-stoic-white font-poppins transition-transform duration-200 lg:sticky lg:top-0 lg:z-auto lg:translate-x-0 lg:max-w-none xl:w-[300px] 2xl:w-[339px] ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Logo */}
        <div className="flex shrink-0 items-center justify-center px-5 pb-6 pt-8 2xl:px-0 2xl:pb-[80px] 2xl:pt-[50px]">
          <img
            src={logoUrl}
            alt="PARAM TeleMed"
            className="h-12 w-auto max-w-full object-contain sm:h-14 2xl:h-[59px] 2xl:w-[185px]"
            onError={(event) => {
              event.currentTarget.style.visibility = "hidden";
            }}
          />
        </div>

        {/* Navigation */}
        <nav className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto overflow-x-hidden pb-4 pl-4 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:pl-5 2xl:gap-5 2xl:pl-8">
          {patientMenu.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onClose}
              className={({ isActive }) =>
                `flex min-h-12 shrink-0 cursor-pointer items-center gap-3 rounded-l-full pl-4 pr-3 font-poppins text-sm font-medium transition-colors sm:min-h-14 sm:gap-[15px] sm:pl-6 sm:pr-4 sm:text-base 2xl:min-h-20 2xl:pl-10 2xl:text-xl ${
                  isActive
                    ? "bg-venetian-nights text-white"
                    : "text-black hover:bg-white/60"
                }`
              }
            >
              {() => (
                <>
                  <span
                    aria-hidden="true"
                    className="block h-5 w-5 shrink-0 bg-current sm:h-6 sm:w-6"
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

export default PatientSidebar;