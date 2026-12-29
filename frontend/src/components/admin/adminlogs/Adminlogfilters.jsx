// -------------------------------------------------------- All imports ----------------------------------------------------//
import { logTabs } from "../../../data/admin/AdminLogsData.js";
import searchIcon from "../../../assets/icons/admin/search_icon.svg";

const AdminLogFilters = () => {
    return (
        <div className="flex flex-wrap items-center justify-between gap-4">
            {/* ----------------------------------------------- Filter Tabs ----------------------------------------------- */}
            <div className="flex gap-2 lg:gap-5 max-w-full overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {logTabs.map((tab, index) => (
                    <button
                        key={tab}
                        className={`shrink-0 p-[13px] rounded-[14px] border border-bellflower-blue font-poppins text-base text-black ${
                            index === 0 ? "bg-soothing-baby-blue" : "bg-white"
                        }`}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {/* ----------------------------------------------- Search Box ----------------------------------------------- */}
            <div className="w-full md:w-[360px] xl:w-[476px] flex items-center gap-2.5 p-[13px] rounded-[14px] border border-bellflower-blue bg-white">
                <img src={searchIcon} alt="" className="w-5 shrink-0" />

                <input
                    type="text"
                    placeholder="Search Notifications"
                    className="flex-1 min-w-0 py-1 outline-none font-lato text-sm text-black placeholder:text-textPlaceholder"
                />
            </div>
        </div>
    );
};

export default AdminLogFilters;