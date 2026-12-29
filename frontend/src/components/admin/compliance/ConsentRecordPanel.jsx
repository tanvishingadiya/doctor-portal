// --------------------------------------------------------- All Imports --------------------------------------------------------- //
import closeIcon from "../../../assets/icons/admin/close.svg";

// --------------------------------------------------------- Consent Record Details Panel --------------------------------------------------------- //
const ConsentRecordPanel = ({ record, onClose }) => {
    // Pair each consent field label with the selected record's value.
    const fields = [
        { label: "Consent ID:", value: record.consentId },
        { label: "Patient Name:", value: record.patient },
        { label: "Provider:", value: record.provider },
        { label: "Consent Type:", value: record.detailsConsentType },
        { label: "Consultation Type:", value: record.consultationType },
        { label: "Status:", value: record.status },
        { label: "Time Stamp:", value: `${record.date}, ${record.time}` },
        { label: "Purpose:", value: record.purpose },
        { label: "Device:", value: record.device },
    ];

    return (
        <aside
            aria-label="Consent Record"
            className="fixed left-3 right-3 top-20 z-20 flex max-h-[calc(100vh-100px)] w-auto flex-col gap-6 overflow-y-auto border-t border-radiant-moon bg-white px-4 py-5 640:px-6 640:py-7 768:left-6 768:right-6 1024:left-[257px] 1024:right-8 1024:top-[100px] 1280:left-auto 1280:h-[calc(100vh-100px)] 1280:max-h-[calc(100vh-100px)] 1280:w-[420px] 1280:gap-8 1280:border-l 1280:border-t-0 1920:right-10 1920:top-[90px] 1920:h-[calc(100vh-90px)] 1920:max-h-[calc(100vh-90px)]"
        >
            {/* Panel heading and close action. */}
            <div className="flex items-center justify-between">
                <h2 className="min-w-0 flex-1 font-poppins text-[20px] font-medium text-black">Consent Record</h2>
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close consent record"
                    className="flex size-6 items-center justify-center font-poppins text-[18px] text-black"
                >
                    <img src={closeIcon} alt="" aria-hidden="true" className="size-7.5" />
                </button>
            </div>

            {/* Present consent metadata as accessible label/value pairs. */}
            <dl className="flex flex-col gap-3">
                {fields.map(({ label, value }) => (
                    <div key={label} className="flex items-start gap-2">
                        <dt className="w-[42%] min-w-0 shrink-0 break-words font-poppins text-[18px] font-normal leading-[27px] text-black">
                            {label}
                        </dt>
                        <dd className="min-w-0 flex-1 break-words font-poppins text-[20px] font-medium leading-[30px] text-black">
                            {value}
                        </dd>
                    </div>
                ))}
            </dl>

            {/* Explain why this consent record is retained. */}
            <div className="flex gap-3 rounded-[10px] border-l-[3px] border-bicycle-yellow bg-glamour-white px-4 py-3">
                <span className="flex size-4 shrink-0 items-center justify-center rounded-full border border-orange-outburst font-poppins text-[11px] font-semibold leading-none text-orange-outburst">
                    !
                </span>
                <div className="min-w-0 flex-1 font-poppins">
                    <h3 className="text-[14px] font-medium leading-5 text-orange-outburst">Note</h3>
                    <p className="break-words text-[12px] leading-4 text-orange-outburst">
                        This consent record is stored for compliance and audit purposes
                    </p>
                </div>
            </div>
        </aside>
    );
};

export default ConsentRecordPanel;
