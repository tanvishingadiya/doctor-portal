import { useSyncExternalStore } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";

import messageIcon from "../../assets/icons/patient/message.svg";
import notifyIcon from "../../assets/icons/patient/bell_icon.svg";
import profileicon from "../../assets/images/doctor/patient_avatar.png";

import { patientMenu } from "../../data/patient/PatientData";
import { authStore } from "../../services/store/authStore";

const PatientHeader = ({
  patientName,
  patientRole = "Patient",
  setIsOpen = () => {},
}) => {
  const session = useSyncExternalStore(
    authStore.subscribe,
    authStore.getSession,
    () => null
  );
  const sessionName = [session?.user?.first_name, session?.user?.last_name]
    .filter(Boolean)
    .join(" ");
  const displayName = patientName || sessionName || "Patient";
  const { pathname } = useLocation();
  const [searchParams] = useSearchParams();

  const currentPage = patientMenu.find((item) =>
    pathname.startsWith(item.path)
  );

  const isNotificationsPage = pathname.startsWith("/patient/notifications");
  const isAppointmentBooking =
    pathname === "/patient/appointments" && searchParams.has("step");
  const pageTitle = isNotificationsPage
    ? "Notifications"
    : isAppointmentBooking
    ? "Appointment"
    : currentPage?.name ?? "Dashboard";

  return (
    <header className="sticky top-0 z-30 flex min-h-[72px] w-full  shrink-0 items-center justify-between gap-1 border-b-2 border-lilac-murmur bg-wash-me-alpha px-2 py-2 sm:min-h-[88px] sm:gap-3 sm:px-4 md:min-h-[120px] md:px-6 md:py-0 2xl:px-9">
      {/* Left: menu toggle and dynamic page title */}
      <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3 xl:gap-6">
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Open navigation menu"
          className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg hover:bg-black/5 sm:h-10 sm:w-10 lg:hidden"
        >
        </button>

        <h1 className="m-0 min-w-0 flex-1 truncate font-poppins text-base font-semibold leading-tight text-black min-[400px]:text-lg sm:flex-none sm:text-2xl md:whitespace-nowrap md:text-[32px] md:leading-[48px]">
          {pageTitle}
        </h1>
      </div>

      {/* Right: messages, notifications and patient avatar */}
      <div className="flex shrink-0 items-center gap-1 sm:gap-3 xl:gap-5 2xl:gap-8">
        {/* Message Icon Link */}
        <Link
          to="/patient/messages"
          aria-label="Open messages"
          className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full hover:bg-black/5 sm:h-10 sm:w-10"
        >
          <img
            src={messageIcon}
            alt=""
            aria-hidden="true"
            className="h-5 w-5 object-contain sm:h-6 sm:w-6"
          />
        </Link>

        {/* Notification Icon Link */}
        <Link
          to="/patient/notifications"
          aria-label="Open notifications"
          className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full hover:bg-black/5 sm:h-6 sm:w-6"
        >
          <img
            src={notifyIcon}
            alt=""
            aria-hidden="true"
            className="h-6 w-6 object-contain sm:h-6 sm:w-6"
          />
        </Link>

        {/* Patient Profile Info */}
        <div className="flex shrink-0 items-center gap-2 md:gap-3 2xl:gap-[15px]">
          <div className="hidden min-w-0 flex-col items-end font-poppins xl:flex">
            <span className="max-w-[180px] truncate text-lg font-medium leading-[30px] text-black 2xl:text-xl">
              {displayName}
            </span>
            <span className="max-w-[180px] truncate text-sm font-medium leading-6 text-ground-truth 2xl:text-base">
              {patientRole}
            </span>
          </div>

          <img
            src={profileicon}
            alt="Patient profile"
            onError={(event) => {
              event.currentTarget.onerror = null;
              event.currentTarget.src = profileicon;
            }}
            className="h-9 w-9 shrink-0 rounded-full bg-lilac-murmur object-cover sm:h-12 sm:w-12 md:h-16 md:w-16 2xl:h-20 2xl:w-20"
          />
        </div>
      </div>
    </header>
  );
};

export default PatientHeader;
