import { Link, useLocation, useNavigate } from "react-router-dom";
import { authStore } from "../../services/store/authStore";
import queryClient from "../../services/providers/queryClient";
import userIcon from "../../assets/icons/admin/user_icon.svg";
import bellIcon from "../../assets/icons/admin/bell_icon.svg";
import settingsIcon from "../../assets/icons/admin/settings_icon.svg";
import menuIcon from "../../assets/icons/doctor/menu.svg";
import { adminPageTitles } from "../../data/admin/AdminData";

// Buttons: 36px on small phones, 40px from the 768 breakpoint up
const iconButton =
    "flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-black transition-colors hover:bg-black/5 768:h-10 768:w-10";

const iconImage = "h-5 w-5 768:h-6 768:w-6";

const AdminHeader = ({ title, onMenuClick }) => {
    const { pathname } = useLocation();
    const navigate = useNavigate();

    const handleLogout = () => {
        authStore.clearSession();
        queryClient.clear();
        navigate('/auth/admin', { replace: true });
    };

    const heading =
        title ||
        adminPageTitles?.[pathname] ||
        Object.entries(adminPageTitles ?? {}).find(
            ([path]) => pathname === path || pathname?.startsWith?.(`${path}/`)
        )?.[1] ||
        "Admin Portal";

    return (
        <header className="flex min-h-16 shrink-0 items-center justify-between gap-2 border-b-2 border-lilac-murmur bg-wash-me/25 pt-[env(safe-area-inset-top)] pl-3 pr-3 768:min-h-20 768:gap-3 768:pl-6 768:pr-6 1024:min-h-[100px] 1024:pl-8 1024:pr-8 1920:min-h-[90px] 1920:pl-10 1920:pr-[45px]">
            <div className="flex min-w-0 flex-1 items-center gap-1 768:gap-2">
                {/* Menu button: only below 1024px */}
                {onMenuClick && (
                    <button
                        type="button"
                        onClick={onMenuClick}
                        aria-label="Open menu"
                        className={`${iconButton} 1024:hidden`}
                    >
                        <img src={menuIcon} alt="" className={iconImage} />
                    </button>
                )}

                <h1 className="min-w-0 truncate font-poppins text-lg font-semibold text-black 768:text-[26px] 1024:text-[32px]">
                    {heading}
                </h1>
            </div>

            <div className="flex shrink-0 items-center gap-0.5 768:gap-2">
                {/* Profile: opens the profile page */}
                <Link to="/admin/profile" aria-label="Profile" className={iconButton}>
                    <img src={userIcon} alt="" className={iconImage} />
                </Link>
                <button type="button" onClick={handleLogout} aria-label="Log out" className={`${iconButton} px-2 text-sm font-medium`}>
                    Log out
                </button>

                {/* Notifications: opens the Notifications page */}
                <Link to="/admin/notifications" aria-label="Notifications" className={iconButton}>
                    <img src={bellIcon} alt="" className={iconImage} />
                </Link>

                {/* Settings */}
                <Link to="/admin/settings" aria-label="Settings" className={iconButton}>
                    <img src={settingsIcon} alt="" className={iconImage} />
                </Link>
            </div>
        </header>
    );
}

export default AdminHeader
