// --------------------------------------------------------- All Imports --------------------------------------------------------- //
import closeIcon from "../../../assets/icons/admin/close.svg";

// --------------------------------------------------------- Audit Log Details Panel --------------------------------------------------------- //
const AuditLogDetailsPanel = ({ record, onClose }) => {
    // Pair audit labels with values from the currently selected event.
    const fields = [
        { label: "Action:", value: record.action },
        { label: "Performed By:", value: record.performedBy },
        { label: "Time Stamp:", value: record.timestamp ?? record.date },
        { label: "Provider:", value: record.provider },
        { label: "License ID:", value: record.licenseNumber },
        { label: "Previous Status:", value: record.previousStatus },
        { label: "Updated Status:", value: record.updatedStatus },
        { label: "Current Status:", value: record.currentStatus },
    ];

    return (
        <aside
            aria-label="Audit Log Details"
            className="fixed left-3 right-3 top-20 z-20 flex max-h-[calc(100vh-100px)] w-auto flex-col gap-6 overflow-y-auto border-t border-radiant-moon bg-white px-4 py-5 640:px-6 640:py-7 768:left-6 768:right-6 1024:left-[257px] 1024:right-8 1024:top-[100px] 1280:left-auto 1280:h-[calc(100vh-100px)] 1280:max-h-[calc(100vh-100px)] 1280:w-[420px] 1280:gap-8 1280:border-l 1280:border-t-0 1920:right-10 1920:top-[90px] 1920:h-[calc(100vh-90px)] 1920:max-h-[calc(100vh-90px)]"
        >
            {/* Panel heading and close action. */}
            <div className="flex items-center justify-between">
                <h2 className="min-w-0 flex-1 font-poppins text-[20px] font-medium text-black">
                    Audit Log Details
                </h2>
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close audit log details"
                    className="flex size-6 items-center justify-center font-poppins text-[18px] text-black"
                >
                    <img src={closeIcon} alt="" aria-hidden="true" className="size-7.5" />
                </button>
            </div>

            {/* Display who performed the action and how the license status changed. */}
            <dl className="flex flex-col gap-4">
                {fields.map(({ label, value }) => (
                    <div key={label} className="flex items-start gap-2">
                        <dt className="w-[42%] min-w-0 shrink-0 break-words font-poppins text-[14px] leading-5 text-black">
                            {label}
                        </dt>
                        <dd className="min-w-0 flex-1 break-words font-poppins text-[14px] font-medium leading-5 text-black">
                            {value}
                        </dd>
                    </div>
                ))}
            </dl>
        </aside>
    );
};

export default AuditLogDetailsPanel;
