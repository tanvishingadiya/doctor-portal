// Imports
import patientAvatar from "../../../assets/images/doctor/patient_avatar.png";
import videoCallIcon from "../../../assets/icons/doctor/video_call.svg";

import eyeIcon from "../../../assets/icons/doctor/iconoir_eye.svg";
import downloadIcon from "../../../assets/icons/doctor/Download.svg";
import sendIcon from "../../../assets/icons/doctor/send.svg";
import retryIcon from "../../../assets/icons/doctor/retry.svg";
import paidIcon from "../../../assets/icons/doctor/redtick.svg";

import InvoiceStatus from "./InvoiceStatus";

// Static invoice table column configuration.
const billingInvoiceColumns = [
    { key: "id", label: "Invoice ID", width: 189 },
    { key: "patient", label: "Patient", width: 300 },
    { key: "type", label: "Type", width: 250 },
    { key: "amount", label: "Amount", width: 189 },
    { key: "status", label: "Status", width: 299 },
    { key: "actions", label: null, width: 227 },
];

// Calculates the total width of all configured table columns.
const TOTAL = billingInvoiceColumns.reduce(
    (sum, column) => sum + column.width,
    0
);

// Common styling for invoice table text.
const TEXT = "font-lato text-sm text-dim-grey 2xl:text-[16px]";

// Defines the actions available for each invoice.
const ACTIONS = {
    view: { label: "View invoice", icon: eyeIcon },
    download: { label: "Download invoice", icon: downloadIcon },
    send: { label: "Send invoice", icon: sendIcon },
    paid: { label: "Mark as paid", icon: paidIcon },
    retry: { label: "Reopen for payment", icon: retryIcon },
};

// Returns the actions according to the invoice payment status.
const getInvoiceActions = (status) => [
    "view",
    "download",
    "send",
    ...(status === "Pending" ? ["paid"] : []),
    ...(status === "Failed" ? ["retry"] : []),
];

// Displays all available actions for an individual invoice row.
const InvoiceRowActions = ({ invoice, onAction }) => (
    <div className="flex w-full flex-nowrap items-center justify-start gap-3 2xl:gap-[26px]">
        {getInvoiceActions(invoice.status).map((action) => {
            const { label, icon } = ACTIONS[action];


            return (
                <button
                    key={action}
                    type="button"

                    onClick={() => onAction(action, invoice)}

                    aria-label={`${label} ${invoice.number}`}
                    title={label}
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-[4px] transition-colors cursor-pointer hover:bg-child-of-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cerulean-blue/40`}
                >
                    <img
                        src={icon}
                        alt=""
                        aria-hidden="true"
                        className="h-[22px] w-[22px] shrink-0 object-contain"
                    />
                </button>
            );
        })}
    </div>
);

// Displays the invoice table on larger screens.
// Smaller screens use InvoiceCards.
const InvoiceTable = ({ invoices, onOpen, onAction }) => (
    <div className="hidden w-full min-w-0 rounded-[14px] bg-white py-2.5 xl:block">
        <div className="w-full overflow-x-auto px-[14px]">
            <table className="w-full min-w-0 table-fixed border-collapse text-left">

                {/* Accessible description for the invoice table. */}
                <caption className="sr-only">Invoice list</caption>

                {/* Sets column widths using the table column configuration. */}
                <colgroup>
                    {billingInvoiceColumns.map((column) => (
                        <col
                            key={column.key}
                            style={{
                                width: `${(
                                    (column.width / TOTAL) * 100
                                ).toFixed(2)}%`,
                            }}
                        />
                    ))}
                </colgroup>

                {/* Table headings. */}
                <thead>
                    <tr className="h-[68px] border-b border-child-of-light">
                        {billingInvoiceColumns.map((column) => (
                            <th
                                key={column.key}
                                scope="col"
                                className="px-3 font-poppins text-base font-medium text-liberty-blue 2xl:px-6 2xl:text-[18px]"
                            >
                                {column.label ?? (
                                    <span className="sr-only">
                                        Actions
                                    </span>
                                )}
                            </th>
                        ))}
                    </tr>
                </thead>

                {/* Invoice records. */}
                <tbody>
                    {invoices.length > 0 ? (
                        invoices.map((invoice) => (
                            <tr
                                key={invoice.id}
                                className="h-[84px] border-b border-child-of-light last:border-b-0 hover:bg-frost-white"
                            >
                                {/* Invoice ID opens the invoice details page. */}
                                <td className="whitespace-nowrap px-3 2xl:px-6">
                                    <button
                                        type="button"
                                        onClick={() => onOpen(invoice)}
                                        className={`${TEXT} cursor-pointer hover:text-cerulean-blue hover:underline`}
                                    >
                                        {invoice.number}
                                    </button>
                                </td>

                                {/* Patient avatar, name and age. */}
                                <td className="px-3 2xl:px-6">
                                    <button
                                        type="button"
                                        onClick={() => onOpen(invoice)}
                                        className="flex cursor-pointer items-center gap-3 text-left 2xl:gap-6"
                                    >
                                        <img
                                            src={patientAvatar}
                                            alt=""
                                            className="h-[50px] w-[50px] shrink-0 rounded-full object-cover"
                                        />

                                        <span className="flex min-w-0 flex-col gap-1">
                                            <span className={`${TEXT} whitespace-nowrap`}>
                                                {invoice.name}
                                            </span>

                                            <span className={`${TEXT} whitespace-nowrap`}>
                                                Age : {invoice.age}
                                            </span>
                                        </span>
                                    </button>
                                </td>

                                {/* Consultation type with its icon. */}
                                <td className={`${TEXT} px-3 2xl:px-6`}>
                                    <span className="inline-flex items-center gap-3 whitespace-nowrap">
                                        <img
                                            src={videoCallIcon}
                                            alt=""
                                            aria-hidden="true"
                                            className="h-7 w-7 shrink-0 object-contain"
                                        />
                                        {invoice.type}
                                    </span>
                                </td>

                                {/* Displays the invoice amount. */}
                                <td className={`${TEXT} whitespace-nowrap px-3 2xl:px-6`}>
                                    {invoice.amountLabel}
                                </td>

                                {/* Payment status of the patient. */}
                                <td className={`${TEXT} px-3 2xl:px-6`}>
                                    <InvoiceStatus status={invoice.status} />
                                </td>

                                {/* Invoice actions. */}
                                <td className="px-3 2xl:px-6">
                                    <InvoiceRowActions
                                        invoice={invoice}
                                        onAction={onAction}
                                    />
                                </td>
                            </tr>
                        ))
                    ) : (
                        // Displayed when no invoices are available.
                        <tr>
                            <td
                                colSpan={billingInvoiceColumns.length}
                                className="px-6 py-12 text-center font-lato text-base text-dim-grey"
                            >
                                No invoices found.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    </div>
);

export default InvoiceTable;
