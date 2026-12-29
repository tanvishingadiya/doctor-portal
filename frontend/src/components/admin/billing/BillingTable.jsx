// -------------------------------------------------------- All imports ----------------------------------------------------//
import viewIcon from "../../../assets/icons/doctor/iconoir_eye.svg";
import receiptIcon from "../../../assets/icons/admin/provider_documents.svg";

// -------------------------------------------------------- Text colours ----------------------------------------------------//
const transactionTypeColors = {
    "Consultation Payment": "text-dim-grey",
    "Failed Payment": "text-glowing-brake-disc",
};

const transactionStatusColors = {
    Successful: "text-welsh-onion",
    Failed: "text-glowing-brake-disc",
};

const claimStatusColors = {
    Successful: "text-welsh-onion",
    Rejected: "text-akabeni",
};

// -------------------------------------------------------- Columns ----------------------------------------------------//
// One list per tab. width = column / Figma table width, in %. colors = text colour of the cell by its value
const billingColumns = {
    Transactions: [
        { key: "transactionId", label: "Transaction ID", width: 15 },
        { key: "type", label: "Type", width: 14.4, colors: transactionTypeColors },
        { key: "patient", label: "Patient", width: 15 },
        { key: "provider", label: "Provider", width: 10.7 },
        { key: "amount", label: "Amount", width: 11.2 },
        { key: "status", label: "Status", width: 10.7, colors: transactionStatusColors },
        { key: "date", label: "Date", width: 10.7 },
        { key: "actions", label: "Actions", width: 12.3 },
    ],
    "Provider Payouts": [
        { key: "provider", label: "Provider", width: 22.9 },
        { key: "earnings", label: "Earnings Summary", width: 22 },
        { key: "pendingPayout", label: "Pending Payout", width: 19.6 },
        { key: "settlementStatus", label: "Settlement Status", width: 16.4 },
        { key: "actions", label: "Actions", width: 19.1 },
    ],
    "Insurance Claims": [
        { key: "claimId", label: "Claim ID", width: 17.2 },
        { key: "patient", label: "Patient", width: 16.5 },
        { key: "provider", label: "Provider", width: 17.2 },
        { key: "amount", label: "Claim Amount", width: 12.3 },
        { key: "status", label: "Status", width: 12.3, colors: claimStatusColors },
        { key: "date", label: "Date", width: 12.3 },
        { key: "actions", label: "Actions", width: 12.2 },
    ],
};

// -------------------------------------------------------- Table widths ----------------------------------------------------//
// One entry per tab: table width / scroll box width. "open" is used while a side panel is open
const billingWidths = {
    Transactions: {
        closed: "w-[300%] 768:w-[250%] 1024:w-[162%]",
        open: "w-[400%] 768:w-[250%] 1024:w-[248.5%]",
    },
    "Provider Payouts": {
        closed: "w-[230%] 768:w-[180%] 1024:w-[108.6%]",
        open: "w-[300%] 768:w-[180%] 1024:w-[165.8%]",
    },
    "Insurance Claims": {
        closed: "w-[250%] 768:w-[220%] 1024:w-[140.9%]",
        open: "w-[350%] 768:w-[220%] 1024:w-[217%]",
    },
};

// -------------------------------------------------------- Side panels ----------------------------------------------------//
// The side panel that the eye icon opens, for each tab
const billingPanels = {
    Transactions: "details",
    "Provider Payouts": "payout",
    "Insurance Claims": "claim",
};

// The table of the open tab. activeTab = name of the tab (picks the columns, width and panel), rows = its rows,
// isPanelOpen = a side panel is open, onOpenPanel(panel, row) opens a side panel
const BillingTable = ({ activeTab, rows = [], isPanelOpen = false, onOpenPanel }) => {
    // Columns, width and panel of the open tab
    const columns = billingColumns?.[activeTab] ?? [];
    const tableWidth = isPanelOpen ? billingWidths?.[activeTab]?.open : billingWidths?.[activeTab]?.closed;
    const panel = billingPanels?.[activeTab];

    return (
        // Scrollbar is hidden, the table still scrolls sideways with trackpad, shift + wheel or touch
        <div
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
            className="w-full overflow-x-auto rounded-[13px] bg-white [&::-webkit-scrollbar]:hidden"
        >
            <table className={`table-fixed border-collapse ${tableWidth}`}>
                {/* ----------------------------------------------- Table header ----------------------------------------------- */}

                <thead>
                    <tr className="border-b border-child-of-light">
                        {columns?.map((column) => (
                            <th key={column?.key} style={{ width: `${column?.width}%` }} className="px-6 py-5 text-left font-poppins text-lg font-medium text-liberty-blue">
                                {column?.label}
                            </th>
                        ))}
                    </tr>
                </thead>

                {/* ----------------------------------------------- Table body ----------------------------------------------- */}

                <tbody>
                    {rows?.map((row) => (
                        <tr key={row?.id} className="border-b border-child-of-light">
                            {columns?.map((column) =>
                                column?.key === "actions" ? (
                                    <td key={column?.key} className="px-6 py-6">
                                        <div className="flex items-center gap-3.25">
                                            {panel ? (
                                                <button type="button" onClick={() => onOpenPanel(panel, row)} aria-label="View details" className="shrink-0 transition-opacity hover:opacity-80">
                                                    <img src={viewIcon} alt="" aria-hidden="true" className="size-8 object-contain" />
                                                </button>
                                            ) : (
                                                <img src={viewIcon} alt="" aria-hidden="true" className="size-8 object-contain" />
                                            )}

                                            {/* The invoice logs icon is only on the Transactions tab */}
                                            {activeTab === "Transactions" && (
                                                <button type="button" onClick={() => onOpenPanel("invoice", row)} aria-label="View invoice logs" className="shrink-0 transition-opacity hover:opacity-80">
                                                    <img src={receiptIcon} alt="" aria-hidden="true" className="size-8 object-contain" />
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                ) : (
                                    <td key={column?.key} className={`px-7.5 py-7.5 font-lato text-base ${column?.colors?.[row?.[column?.key]] ?? "text-dim-grey"}`}>
                                        {row?.[column?.key]}
                                    </td>
                                )
                            )}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default BillingTable;