// --- All imports --- //
import { filterTabs } from "../../../data/admin/AdminSupportTicketsData.js";

const AdminTicketTabs = () => {
    return (
        <div className="flex items-center gap-2.5 640:gap-3.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {/* --- Static Filter Tabs --- */}
            {filterTabs.map((tab, index) => (
                <button
                    key={tab}
                    className={`flex-1 min-w-fit shrink-0 whitespace-nowrap py-2.5 640:py-3 px-5 rounded-[12px] border border-bellflower-blue font-poppins text-sm 640:text-base text-black ${
                        index === 0 ? "bg-soothing-baby-blue" : "bg-white"
                    }`}
                >
                    {tab}
                </button>
            ))}
        </div>
    );
};

export default AdminTicketTabs;