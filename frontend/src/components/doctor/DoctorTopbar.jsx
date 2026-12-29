// Shared doctor header: current page title, notifications, and avatar.
import { Link, useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import bellIcon from "../../assets/icons/doctor/bell_notification.svg";
import menuIcon from "../../assets/icons/doctor/menu.svg";
import defaultDoctorAvatar from "../../assets/images/doctor/standard_doctor_avatar.png";

import { doctorMenu, doctorProfile } from "../../data/doctor/DoctorData";
import { authStore } from "../../services/store/authStore";
import { getDoctorUnreadCount } from "../../services/doctor/notificationService";

const ProfileCompletion = ({ value }) => (
  <div
    className="flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-lg bg-azure-mist p-1 640:h-[56px] 640:w-[56px] 640:rounded-xl 640:p-1.5 768:h-[64px] 768:w-[64px] 768:p-2"
    aria-label={value === null ? "Profile completion unavailable" : `Profile completion ${value}%`}
  >
    <div
      className="flex h-full w-full items-center justify-center rounded-full font-poppins text-[9px] font-medium text-liberty-blue/75 640:text-xs 768:text-sm"
      style={{
        background: value === null
          ? "var(--color-light-pastel-mint)"
          : `conic-gradient(var(--color-luxury-green) ${value}%, var(--color-light-pastel-mint) ${value}% 100%)`,
      }}
    >
      <span className="flex h-[78%] w-[78%] items-center justify-center rounded-full bg-azure-mist">
        {value === null ? "—" : `${value}%`}
      </span>
    </div>
  </div>
);

const DoctorTopbar = ({
  profile,
  professional,
  profileDocuments = [],
  profileDocumentsLoaded = false,
  doctorName,
  doctorRole = doctorProfile.role,
  onMenuClick = () => { },
}) => {
  const { pathname } = useLocation();
  const sessionUser = authStore.getSession()?.user;
  const unreadQuery = useQuery({
    queryKey: ["doctor-notification-unread", sessionUser?.id],
    queryFn: getDoctorUnreadCount,
    enabled: Boolean(sessionUser?.id),
    refetchInterval: 30000,
    refetchOnWindowFocus: true,
  });
  const unreadCount = unreadQuery.data?.count ?? 0;
  const savedDoctorName = [profile?.firstName, profile?.lastName]
    .filter(Boolean)
    .join(" ");
  const doctorDisplayName = savedDoctorName
    || [sessionUser?.first_name, sessionUser?.last_name].filter(Boolean).join(" ")
    || doctorName
    || "Doctor";

  const profileCompletion = (() => {
    if (!profile || !professional || !profileDocumentsLoaded) {
      return null;
    }

    const values = [
      profile.firstName,
      profile.lastName,
      profile.email,
      profile.mobile,
      profile.address,
      profile.country,
      profile.state,
      profile.photoUrl,
      professional.specialties,
      professional.yearsOfExperience,
      professional.qualifications,
      professional.medicalRegistrationNumber,
      professional.clinicName,
      professional.languages,
      professional.consultationFees,
      professional.bio,
      profileDocuments.length > 0,
    ];
    const completed = values.filter((value) => {
      if (Array.isArray(value)) return value.length > 0;
      if (typeof value === "boolean") return value;
      return value !== null && value !== undefined && String(value).trim() !== "";
    }).length;

    return Math.round((completed / values.length) * 100);
  })();

  // Match the current URL to its menu entry to show the corresponding page title.
  const currentPage = doctorMenu.find((item) =>
    pathname.startsWith(item.path)
  );

  // Notifications opens from the bell, so it has no sidebar entry
  const isNotificationsPage = pathname.startsWith("/doctor/notifications");
  const isAddNotePage = pathname.startsWith("/doctor/add-note");
  const pageTitle = isNotificationsPage
    ? "Notifications"
    : isAddNotePage
      ? "Add Note"
    : currentPage?.title ?? "";
  const isProfilePage = pathname.startsWith("/doctor/profile");
  return (
    <header className={`sticky top-0 z-30 flex h-[80px] min-h-[80px] w-full min-w-0 shrink-0 items-center justify-between gap-1 border-b-2 border-lilac-murmur px-2 640:gap-3 640:px-4 768:px-6 1536:px-9 ${isProfilePage ? "bg-wash-me/24" : "bg-white"}`}>
      {/* Left: menu, title, and profile completion */}
      <div className="flex min-w-0 flex-1 items-center gap-2 640:gap-3 1280:gap-6">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          className="flex h-[36px] w-[36px] shrink-0 cursor-pointer items-center justify-center rounded-lg hover:bg-black/5 640:h-[40px] 640:w-[40px] 1024:hidden"
        >
          <img
            src={menuIcon}
            alt=""
            aria-hidden="true"
            className="h-[24px] w-[24px] object-contain"
          />
        </button>

        <h1 className={`m-0 min-w-0 flex-1 truncate font-poppins text-base font-semibold leading-tight text-black min-[400px]:text-lg 640:flex-none 640:text-2xl 768:whitespace-nowrap 768:text-[32px] ${isAddNotePage ? "768:leading-[32px]" : "768:leading-[48px]"}`}>
          {pageTitle}
        </h1>

        {isProfilePage && (
          <ProfileCompletion value={profileCompletion} />
        )}

      </div>

      {/* Right: notifications and doctor avatar */}
      <div className="flex shrink-0 items-center gap-1 640:gap-3 1280:gap-5 1536:gap-8">
        <Link
          to="/doctor/notifications"
          aria-label={unreadCount ? `Notifications, ${unreadCount} unread` : "Notifications"}
          aria-current={isNotificationsPage ? "page" : undefined}
          className={`relative flex h-[32px] w-[32px] shrink-0 cursor-pointer items-center justify-center rounded-full 640:h-[40px] 640:w-[40px] ${
            isNotificationsPage
              ? "bg-biloxi-blue text-white"
              : "text-black hover:bg-black/5"
          }`}
        >
          <span
            aria-hidden="true"
            className="h-[20px] w-[20px] bg-current 640:h-[24px] 640:w-[24px] 768:h-[28px] 768:w-[28px]"
            style={{
              mask: `url("${bellIcon}") center / contain no-repeat`,
              WebkitMask: `url("${bellIcon}") center / contain no-repeat`,
            }}
          />
          {unreadCount > 0 && <span aria-hidden="true" className="absolute -right-1 -top-1 flex min-h-[18px] min-w-[18px] items-center justify-center rounded-full border-2 border-white bg-red-600 px-0.5 font-lato text-[10px] font-bold leading-none text-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>}
        </Link>

        <div className="flex shrink-0 items-center gap-2 768:gap-3 1536:gap-[15px]">
          <div className="hidden min-w-0 flex-col items-end 1280:flex">
            <span className="max-w-[180px] truncate font-poppins text-lg font-medium leading-[30px] text-black 1536:text-xl">
              {doctorDisplayName}
            </span>

            <span className="max-w-[180px] truncate font-poppins text-sm font-medium leading-6 text-ground-truth 1536:text-base">
              {doctorRole}
            </span>
          </div>

          <img
            src={defaultDoctorAvatar}
            alt="Doctor profile"
            className="h-[36px] w-[36px] shrink-0 rounded-full bg-lilac-murmur object-cover 640:h-[48px] 640:w-[48px] 768:h-[56px] 768:w-[56px] 1536:h-[64px] 1536:w-[64px]"
          />
        </div>
      </div>
    </header>
  );
};

export default DoctorTopbar;
