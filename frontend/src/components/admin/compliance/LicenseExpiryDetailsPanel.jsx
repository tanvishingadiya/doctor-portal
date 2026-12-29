// --------------------------------------------------------- All Imports --------------------------------------------------------- //
import closeIcon from "../../../assets/icons/admin/close.svg";

// --------------------------------------------------------- License Expiry Details Panel --------------------------------------------------------- //
const LicenseExpiryDetailsPanel = ({ record, onClose }) => {
    // Format the remaining time so overdue licenses are described clearly.
    const daysRemaining =
        record.daysRemaining < 0
            ? `${Math.abs(record.daysRemaining)} days overdue`
            : `${record.daysRemaining} days`;
    // Collect the selected license values for consistent label/value rendering.
    const fields = [
        { label: "Provider:", value: record.provider },
        { label: "License ID:", value: record.licenseNumber },
        { label: "License Type:", value: record.licenseType },
        { label: "Issued On:", value: record.issueDate },
        { label: "Expiry Date:", value: record.expiryDate },
        { label: "Current Status:", value: record.status },
        { label: "Days Remaining:", value: daysRemaining },
    ];

    return (
        <aside
            aria-label="License Expiry Details"
            className="fixed left-3 right-3 top-20 z-20 flex max-h-[calc(100vh-100px)] w-auto flex-col gap-6 overflow-y-auto border-t border-radiant-moon bg-white px-4 py-5 640:px-6 640:py-7 768:left-6 768:right-6 1024:left-[257px] 1024:right-8 1024:top-[100px] 1280:left-auto 1280:h-[calc(100vh-100px)] 1280:max-h-[calc(100vh-100px)] 1280:w-[420px] 1280:gap-8 1280:border-l 1280:border-t-0 1920:right-10 1920:top-[90px] 1920:h-[calc(100vh-90px)] 1920:max-h-[calc(100vh-90px)]"
        >
            {/* Panel heading and close action. */}
            <div className="flex items-center justify-between">
                <h2 className="min-w-0 flex-1 font-poppins text-[20px] font-medium text-black">
                    License Expiry Details
                </h2>
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close license expiry details"
                    className="flex size-6 items-center justify-center font-poppins text-[18px] text-black"
                >
                    <img src={closeIcon} alt="" aria-hidden="true" className="size-7.5" />
                </button>
            </div>

            {/* Show identifying and current expiry information for the license. */}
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

            {/* Explain the renewal state and provide the reminder action. */}
            <div className="flex gap-3 rounded-[10px] border-l-[3px] border-bicycle-yellow bg-glamour-white px-4 py-3">
                <span className="flex size-4 shrink-0 items-center justify-center rounded-full border border-orange-outburst font-poppins text-[11px] font-semibold leading-none text-orange-outburst">
                    !
                </span>
                <div className="min-w-0 flex-1 font-poppins">
                    <h3 className="text-[14px] font-medium leading-5 text-orange-outburst">
                        Expiry Warning
                    </h3>
                    <p className="break-words text-[12px] leading-4 text-orange-outburst">
                        {record.status === "Expired"
                            ? "This license has expired. Please submit a valid license to remain compliant."
                            : `This license expires in ${record.daysRemaining} days. Please renew it before the expiry date.`}
                    </p>
                </div>
            </div>

            <button
                type="button"
                className="group relative w-full overflow-hidden rounded-[8px] bg-cornflower-blue px-4 py-3 font-poppins text-[14px] font-medium text-white"
            >
                Send Reminder
                <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -translate-x-[150%] skew-x-12 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.45),transparent)] transition-transform duration-1500 ease-in-out group-hover:translate-x-[450%] motion-reduce:transition-none"
                />
            </button>
        </aside>
    );
};

export default LicenseExpiryDetailsPanel;
