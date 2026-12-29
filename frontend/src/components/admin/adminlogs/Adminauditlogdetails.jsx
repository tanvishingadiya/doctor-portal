// -------------------------------------------------------- All imports ----------------------------------------------------//
import { auditLogDetails } from "../../../data/admin/AdminLogsData.js";
import crossIcon from "../../../assets/icons/admin/side_cross_icon.svg";

const AdminAuditLogDetails = ({ onClose }) => {
    return (
        // right sidebar panel
        <aside
            onClick={(e) => e.stopPropagation()}
            className="fixed top-16 sm:top-20 lg:top-24 bottom-0 right-0 z-40 w-full sm:w-[360px] xl:w-[400px] bg-white border border-ghost px-[18px] py-[34px] overflow-y-auto flex flex-col gap-[52px]"
        >
            {/* ----------------------------------------------- Header & Close Icon ----------------------------------------------- */}
            <div className="flex items-center justify-between">
                <h2 className="font-lato font-semibold text-2xl text-ink-black">
                    Audit Log Details
                </h2>

                <button onClick={onClose} className="w-[30px] h-[30px] cursor-pointer">
                    <img src={crossIcon} alt="Close" className="w-full h-full" />
                </button>
            </div>

            {/* ----------------------------------------------- Audit Log Details List ----------------------------------------------- */}
            <div className="flex flex-col gap-[15px] font-poppins">
                {auditLogDetails.map((item) => (
                    <div key={item.label} className="flex items-start gap-2">
                        <span className="w-[41%] shrink-0 text-[16px] text-black">
                            {item.label}
                        </span>
                        <span className="flex-1 font-medium text-[17px] text-black">
                            {item.value}
                        </span>
                    </div>
                ))}
            </div>
        </aside>
    );
};

export default AdminAuditLogDetails;