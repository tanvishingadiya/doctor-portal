//---------------------Imports----------------//
import { Link } from "react-router-dom";

//---------------------Profile Tabs----------------//
const ProfileTabs = ({ tabs = [], activeTab }) => {
  return (
    <nav aria-label="Profile sections" className="bg-white">
      <div className="w-full overflow-x-auto overscroll-x-contain 1280:overflow-visible">
        <div className="flex w-max min-w-full gap-2 1280:grid 1280:w-full 1280:grid-cols-4">
          {tabs.map((tab) => {
            const isActive = activeTab === tab;

            return (
              <Link
                key={tab}
                to={`/doctor/profile/${tab.toLowerCase().replace(/\W+/g, "-")}`}
                onClick={(event) => {
                  if (window.matchMedia("(max-width: 1279px)").matches) {
                    event.currentTarget.scrollIntoView({
                      behavior: "smooth",
                      block: "nearest",
                      inline: "center",
                    });
                  }
                }}
                aria-current={isActive ? "page" : undefined}
                className={`flex min-h-[51px] shrink-0 cursor-pointer items-center justify-center rounded-full px-3 py-3 text-center font-poppins text-base leading-snug transition-colors 640:px-5 640:text-lg ${
                  isActive
                    ? "bg-chrome-white-e8f2fa font-medium text-cotton-blue"
                    : "bg-transparent font-normal text-gray-navy hover:bg-dr-white"
                }`}
              >
                <span className="whitespace-nowrap">{tab}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
};

export default ProfileTabs;
