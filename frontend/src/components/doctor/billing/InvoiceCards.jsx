// Imports
import patientAvatar from "../../../assets/images/doctor/patient_avatar.png";
import videoCallIcon from "../../../assets/icons/doctor/video_call.svg";

import eyeIcon from "../../../assets/icons/doctor/iconoir_eye.svg";
import downloadIcon from "../../../assets/icons/doctor/Download.svg";
import sendIcon from "../../../assets/icons/doctor/send.svg";
import retryIcon from "../../../assets/icons/doctor/retry.svg";
import paidIcon from "../../../assets/icons/doctor/redtick.svg";

import InvoiceStatus from "./InvoiceStatus";


// Common styling for label and value.
const LABEL = "font-lato text-[13px] text-always-indigo sm:text-sm";
const VALUE = "font-lato text-sm text-dim-grey sm:text-base";

// Defines the icons and labels for each invoice action.
const ACTIONS = {
    view: { label: "View invoice", icon: eyeIcon },
    download: { label: "Download invoice", icon: downloadIcon },
    send: { label: "Send invoice", icon: sendIcon },
    paid: { label: "Mark as paid", icon: paidIcon },
    retry: { label: "Reopen for payment", icon: retryIcon },
};

// Displays actions according to the invoice payment status.
const getInvoiceActions = (status) => [
    "view",
    "download",
    "send",
    ...(status === "Pending" ? ["paid"] : []),
    ...(status === "Failed" ? ["retry"] : []),
];

// Renders the available action buttons for an invoice card.
const InvoiceCardActions = ({ invoice, onAction }) => (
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

// Displays invoice cards on smaller screens.
const InvoiceCards = ({ invoices, onOpen, onAction }) => (
    <div className="flex w-full min-w-0 flex-col gap-3 xl:hidden">
        {invoices.length > 0 ? (
            invoices.map((invoice) => (
                <article
                    key={invoice.id}
                    className="min-w-0 rounded-[12px] border border-bellflower-blue bg-white p-3 sm:p-5"
                >
                    {/* Patient information opens invoice details. */}
                    <button
                        type="button"
                        onClick={() => onOpen(invoice)}
                        className="flex w-full min-w-0 cursor-pointer items-center gap-3 text-left"
                    >
                        <img
                            src={patientAvatar}
                            alt=""
                            className="h-11 w-11 shrink-0 rounded-full object-cover sm:h-[50px] sm:w-[50px]"
                        />

                        <span className="min-w-0">
                            <span className="block truncate font-poppins text-[15px] font-medium text-liberty-blue sm:text-[17px]">
                                {invoice.name}
                            </span>

                            <span className={`${LABEL} block`}>
                                {invoice.number} &middot; Age: {invoice.age}
                            </span>
                        </span>
                    </button>

                    {/* Consultation type, amount and payment status. */}
                    <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-child-of-light pt-4">
                        <div>
                            <dt className={LABEL}>Type</dt>

                            <dd className={`${VALUE} mt-1 flex items-center gap-2`}>
                                <img
                                    src={videoCallIcon}
                                    alt=""
                                    aria-hidden="true"
                                    className="h-6 w-6 object-contain"
                                />
                                {invoice.type}
                            </dd>
                        </div>

                        <div>
                            <dt className={LABEL}>Amount</dt>

                            <dd className={`${VALUE} mt-1`}>
                                {invoice.amountLabel}
                            </dd>
                        </div>

                        <div className="col-span-2">
                            <dt className={LABEL}>Status</dt>

                            <dd className={`${VALUE} mt-1`}>
                                <InvoiceStatus
                                    status={invoice.status}
                                    dotSize="h-4 w-4"
                                />
                            </dd>
                        </div>
                    </dl>

                    {/* Invoice actions */}
                    <div className="mt-4 border-t border-child-of-light pt-3">
                        <InvoiceCardActions
                            invoice={invoice}
                            onAction={onAction}
                        />
                    </div>
                </article>
            ))
        ) : (
            // Displayed when no invoices are available.
            <div className="rounded-[12px] bg-white px-4 py-10 text-center font-lato text-[15px] text-dim-grey">
                No invoices found.
            </div>
        )}
    </div>
);

export default InvoiceCards;
