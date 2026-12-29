import PrintIcon from "../../../assets/icons/patient/print_icon_blue.svg";
import DownloadIcon from "../../../assets/icons/patient/download_icon_blue.svg";
import ExportIcon from "../../../assets/icons/patient/export_icon_blue.svg";
import EmailIcon from "../../../assets/icons/patient/email_button_blue.svg";
import ChatIcon from "../../../assets/icons/patient/chat_button_blue.svg";
import MangifyingGlass from "../../../assets/icons/patient/magnifying.svg"
const actions = [
    {
        label: "Print",
        icon: PrintIcon,
    },
    {
        label: "Download PDF",
        icon: DownloadIcon,
    },
    {
        label: "Export CCR",
        icon: ExportIcon,
    },
    {
        label: "Email",
        icon: EmailIcon,
    },
    {
        label: "Chat",
        icon: ChatIcon,
    },
];
const HealthQuickActions = () => {
    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 1024:justify-between">
                {actions.map((action) => (
                    <button
                        key={action.label}
                        type="button"
                        onClick={action.onClick}
                        className="flex min-h-11 items-center justify-center gap-2 rounded-xl border
border-blue-100 bg-white px-3 py-2 font-poppins text-royal-blue text-
[clamp(16px,0.85vw,18px)] hover:bg-blue-50"
                    >
                        <img src={action.icon} alt="" className="h-4 w-4 shrink-0" />
                        {action.label}
                    </button>
                ))}
            </div>
            <div className="flex min-h-14 items-center gap-3 rounded-xl border border-blue-100
bg-white px-4 py-3">
                <img src={MangifyingGlass} alt="Search Icon" />
                <input
                    type="text"
                    placeholder="Search Notifications"
                    className="min-w-0 w-full bg-transparent font-poppins text-
[clamp(14px,0.85vw,16px)] outline-none placeholder:text-dim-gray"
                />
            </div>
        </div>
    );
};
export default HealthQuickActions;