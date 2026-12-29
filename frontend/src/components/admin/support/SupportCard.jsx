// --- All imports --- //
import { initialTickets } from "../../../data/admin/AdminSupportTicketsData.js";
import bgUnion from "../../../assets/icons/support/bgunion_icon.svg";
import headphoneMic from "../../../assets/icons/admin/headphonemic_icon.svg";

const AdminTicketCards = ({ onView, onAction }) => {
    // --- Empty State (shown when there are no tickets) --- //
    if (initialTickets.length === 0) {
        return (
            <div className="py-[20%] flex flex-col items-center font-poppins">
                <div className="relative w-[55%] 640:w-[40%] 1024:w-[25%]">
                    <img src={bgUnion} alt="" className="w-full" />
                    <img
                        src={headphoneMic}
                        alt=""
                        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[43.5%]"
                    />
                </div>

                <p className="mt-10 text-center font-medium text-base 640:text-[20px] text-textSubtle">
                    No Ticket has been Raised Yet.
                </p>
            </div>
        );
    }

    // --- Ticket Cards List --- //
    return (
        <div className="flex flex-col gap-4 640:gap-5 1024:gap-6">
            {initialTickets.map((ticket) => (
                <div
                    key={ticket.id}
                    className={`bg-white rounded-[10px] p-4 640:px-6 640:py-4 flex flex-col gap-2 font-poppins border-l-[5px] ${ticket.borderColor}`}
                >
                    {/* --- Title & Status --- */}
                    <div className="flex items-center justify-between gap-2">
                        <h3 className="min-w-0 font-medium text-sm 420:text-base 1024:text-[17px] 1280:text-[20px] text-black truncate">
                            {ticket.title}
                        </h3>
                        <span className={`px-2.5 1280:px-3.5 py-0.5 rounded-[86px] shrink-0 whitespace-nowrap text-xs 1024:text-sm 1280:text-[18px] ${ticket.badgeBg} ${ticket.badgeTextColor}`}>
                            {ticket.status}
                        </span>
                    </div>

                    {/* --- User & Time --- */}
                    <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-sm 1280:text-[18px] text-armoury">
                        <span>{ticket.user}</span>
                        <span>{ticket.time}</span>
                    </div>

                    {/* --- Assigned Agent --- */}
                    {ticket.assignedTo && (
                        <p className="text-sm 1280:text-[18px] text-armoury">
                            Assigned: {ticket.assignedTo}
                        </p>
                    )}

                    <hr className="border-palladium my-1.5" />

                    {/* --- Description & Buttons --- */}
                    
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="flex-1 min-w-[180px] break-words text-sm 1280:text-[18px] text-armoury">
                            {ticket.description}
                        </p>

                        <div className="ml-auto flex shrink-0 items-center justify-end gap-3">
                            
                            {ticket.hasViewButton && (
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onView(ticket);
                                    }}
                                    className={`px-5 640:px-6 py-1.5 rounded-[8px] text-white text-sm 1280:text-[18px] whitespace-nowrap ${ticket.viewBtnBg}`}
                                >
                                    View
                                </button>
                            )}

                            {ticket.actionButton && (
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onAction(ticket.actionButton);
                                    }}
                                    className={`px-4 640:px-5 py-1.5 rounded-[8px] border text-sm 1280:text-[18px] text-black bg-white whitespace-nowrap ${ticket.actionBtnBorder}`}
                                >
                                    {ticket.actionButton}
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default AdminTicketCards;