// --- All imports --- //
import { Link } from "react-router-dom";
import Button from "../../common/Button.jsx";
import crossIcon from "../../../assets/icons/admin/side_cross_icon.svg";

// --- Dummy Ticket Data --- //
const rows = [
    { label: "Ticket ID:", value: "TCK-10234" },
    { label: "Subject:", value: "Payment issue" },
    { label: "User:", value: "Aarav Patel (Patient)" },
    { label: "Status:", value: "Open" },
    { label: "Created On:", value: "2 Mar 2026" },
    { label: "Assigned To:", value: "Unassigned" },
];

const AdminTicketInfo = ({ onClose, onAssign }) => {
    return (
        
        <aside className="fixed top-[72px] bottom-0 right-0 w-full 640:static 640:shrink-0 640:w-[250px] 768:w-[290px] 1024:w-[32%] 1280:w-[30%] 640:-mt-6 640:-mr-6 bg-white border border-ghost shadow-xl 640:shadow-none px-5 py-6 flex flex-col justify-between gap-10 overflow-y-auto">
            <div className="flex flex-col gap-7">
                {/* --- Header & Close Icon --- */}
                <div className="flex items-center justify-between gap-2">
                    <h2 className="font-lato font-semibold text-xl 640:text-2xl text-ink-black">
                        Ticket Info
                    </h2>

                    <Link to="" onClick={onClose} className="w-6 h-6 shrink-0">
                        <img src={crossIcon} alt="Close" className="w-full h-full" />
                    </Link>
                </div>

                {/* --- Ticket Details List --- */}
                <div className="flex flex-col gap-4 font-poppins">
                    {rows.map((row) => (
                        
                        <div key={row.label} className="flex flex-col gap-0.5 1280:flex-row 1280:gap-3">
                            <span className="1280:w-[38%] 1280:shrink-0 text-sm 640:text-base 1536:text-[18px] text-black">
                                {row.label}
                            </span>

                            <span className="flex-1 min-w-0 break-words font-medium text-sm 640:text-base 1536:text-[19px] text-black">
                                {row.value}
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            {/* --- Assign Button --- */}
            <div className="flex justify-center">
                <Button
                    shine
                    size="unstyled"
                    onClick={onAssign}
                    className="w-[52%] min-w-[120px] py-3 rounded-[12px] font-normal font-lato text-base 640:text-lg 1536:text-[20px]"
                >
                    Assign
                </Button>
            </div>
        </aside>
    );
};

export default AdminTicketInfo;