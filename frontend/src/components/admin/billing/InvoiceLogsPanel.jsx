// -------------------------------------------------------- All imports ----------------------------------------------------//
import closeIcon from "../../../assets/icons/admin/close.svg";

// -------------------------------------------------------- Fields ----------------------------------------------------//
const invoiceLogFields = [
    { key: "event", label: "Event" },
    { key: "timestamp", label: "Timestamp" },
    { key: "status", label: "Status" },
];

const InvoiceLogsPanel = ({ logs = [], onClose }) => {
    return (
        <aside
            aria-label="Invoice Logs"
            className="flex w-full shrink-0 flex-col items-center gap-8 border border-ghost bg-white px-3 py-8.5 768:px-4.5 1024:-my-6 1024:-mr-9 1024:w-[34%] 1024:gap-14.25 1920:w-[29.5%]"
        >
            {/* ----------------------------------------------- Title and close ----------------------------------------------- */}

            <div className="flex w-full items-center justify-between gap-2 768:gap-4">
                {/* overflow-hidden lets the title shrink and wrap, so it never pushes the close button out */}
                <h2 className="w-full overflow-hidden break-words font-lato text-lg font-semibold text-ink-black 768:text-xl 1024:text-[26px]">Invoice Logs</h2>

                {/* Figma: 30px box with an 8.84px icon. shrink-0 keeps it from being squeezed on small screens */}
                <button type="button" onClick={onClose} aria-label="Close invoice logs" className="flex size-7.5 shrink-0 items-center justify-center transition-opacity hover:opacity-70">
                    <img src={closeIcon} alt="" aria-hidden="true" className="size-[20.84px] object-contain" />
                </button>
            </div>

            {/* ----------------------------------------------- Logs ----------------------------------------------- */}

            <div className="flex w-full flex-col gap-7">
                {logs?.map((log) => (
                    <section key={log?.id} className="flex w-full flex-col gap-6.5">
                        <h3 className="font-lato text-xl font-semibold text-ink-black 1024:text-[25px]">{log?.title}</h3>

                        <dl className="flex w-full flex-col gap-3.75 rounded-[14px] bg-silent-snowfall p-2.5">
                            {invoiceLogFields?.map((field) => (
                                <div key={field?.key} className="flex w-full flex-col items-start gap-0.5 1024:flex-row 1024:gap-0">
                                    <dt className="w-full font-poppins text-base text-black 1024:w-[38%] 1024:text-lg">{field?.label}:</dt>
                                    <dd className="w-full break-words font-poppins text-lg font-medium text-black 1024:w-[62%] 1024:text-xl">{log?.[field?.key]}</dd>
                                </div>
                            ))}
                        </dl>
                    </section>
                ))}
            </div>
        </aside>
    );
};

export default InvoiceLogsPanel;