import { downloadInvoice } from "../../../services/doctor/billingService";
//imports
import { useSyncExternalStore } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate, useParams } from "react-router-dom";

import videoCallIcon from "../../../assets/icons/doctor/video_call.svg";
import blueCalendar from "../../../assets/icons/doctor/bluecalender.svg";
import blueClock from "../../../assets/icons/doctor/blueclock.svg";

import Button from "../../../components/common/Button";
import DetailRow from "../../../components/doctor/billing/DetailRow";
import InvoiceStatus from "../../../components/doctor/billing/InvoiceStatus";
import { getInvoice } from "../../../services/doctor/billingService";
import { authStore } from "../../../services/store/authStore";

// Reusable date and time display with calendar and clock icons.
const DateTime = ({ date, time }) => (
    <>
        <span className="inline-flex items-center gap-3">
            <img
                src={blueCalendar}
                alt=""
                aria-hidden="true"
                className="h-6 w-6 shrink-0 object-contain"
            />
            {date}
        </span>

        {time && (
            <span className="inline-flex items-center gap-3">
                <img
                    src={blueClock}
                    alt=""
                    aria-hidden="true"
                    className="h-6 w-6 shrink-0 object-contain"
                />
                {time}
            </span>
        )}
    </>
);

// Displays one row of the Billing Breakdown table.
const BreakdownRow = ({ label, value, strong = false }) => (
    <div
        className={`grid grid-cols-2 items-center border-b border-child-of-light px-[14px] ${strong ? "min-h-[68px]" : "min-h-[86px]"
            } last:border-b-0`}
    >
        <span
            className={`px-6 font-poppins text-base 2xl:text-[20px] ${strong
                    ? "font-medium text-liberty-blue"
                    : "text-dim-grey"
                }`}
        >
            {label}
        </span>

        <span
            className={`px-6 font-poppins text-base 2xl:text-[20px] ${strong
                    ? "font-medium text-biloxi-blue"
                    : "text-dim-grey"
                }`}
        >
            {value}
        </span>
    </div>
);

//outer card layout which is reusable.
const DetailSection = ({ title, children }) => (
    <section className="flex min-w-0 flex-col rounded-2xl bg-himalayan-white px-2.5 py-5">
        <h2 className="flex min-h-[49px] items-center px-1 font-poppins text-lg font-medium text-black 2xl:text-[20px]">
            {title}
        </h2>

        <div className="mt-5 min-w-0 rounded-[14px] bg-white px-2.5 pb-5 2xl:mt-[20px]">
            {children}
        </div>
    </section>
);

const BillingDetails = () => {
    const navigate = useNavigate();
    const { invoiceId } = useParams();

    const session = useSyncExternalStore(authStore.subscribe, authStore.getSession, () => null);
    const sessionKey = session?.sessionId || session?.user.id;
    const detail = useQuery({
        queryKey: ["doctor", "billing", sessionKey, "invoice", invoiceId],
        queryFn: ({ signal }) => getInvoice(invoiceId, signal),
        enabled: Boolean(sessionKey && invoiceId),
        retry: false,
    });
    const invoice = detail.data;
    const missing = detail.error?.response?.status === 404;
    const title = !sessionKey ? "Sign in to view invoices" : detail.isPending ? "Loading invoice…" : missing ? "Invoice not found" : "Invoice unavailable";

    const goBack = () => navigate("/doctor/billing");

    // Display a fallback when the requested invoice does not exist.
    if (!invoice) {
        return (
            <section className="flex w-full flex-col items-center gap-4 rounded-2xl bg-himalayan-white px-4 py-16 text-center">
                <h2 className="font-poppins text-xl font-medium text-black">
                    {title}
                </h2>

                <p className="font-lato text-base text-dim-grey">
                    {detail.error?.response?.data?.message || detail.error?.message}
                </p>

                <Link to="/doctor/billing" className="cursor-pointer rounded-[14px] bg-biloxi-blue px-6 py-3 font-poppins text-base text-white transition-colors hover:bg-primaryBlueHover"
                >
                    Back to Billing
                </Link>
            </section>
        );
    }

    const {
        contactNumber,
        email,
        breakdown,
        payout,
        consultation,
        payment
    } = invoice;

    return (
        <div className="flex w-full min-w-0 max-w-full flex-col gap-4 2xl:gap-5">

            {/* Back navigation and current invoice ID. */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                <button
                    type="button"
                    onClick={goBack}
                    className="w-fit cursor-pointer font-poppins text-base font-medium text-cyan-cornflower-blue hover:underline sm:text-base"
                >
                    Back to Billing
                </button>

                <p className="font-poppins text-base font-medium text-black 2xl:text-[20px]">
                    Invoice {invoice.number}
                </p>
            </div>

            {/* Export report action. */}
            <div className="flex justify-end">
                <Button
                    type="button"
                    onClick={() => downloadInvoice(invoice).catch(() => window.alert("Could not download the invoice."))}
                    variant="primary"
                    size="unstyled"
                    className="h-[56px] w-[180px] min-w-[180px] cursor-pointer whitespace-nowrap rounded-[14px] bg-biloxi-blue px-4 font-poppins text-[20px] leading-[30px] font-normal text-white hover:bg-primaryBlueHover"
                >
                    Download PDF
                </Button>
            </div>

            {/* Two-column invoice details layout. */}
            <div className="grid min-w-0 grid-cols-1 items-start gap-4 xl:grid-cols-[755fr_771fr] 2xl:gap-4">

                {/* Left column: Patient, billing and payout details. */}
                <div className="flex min-w-0 flex-col gap-4 2xl:gap-[30px]">

                    {/* Patient Details */}
                    <DetailSection title="Patient Details">
                        <DetailRow label="Patient Name">
                            {invoice.name}
                        </DetailRow>

                        <DetailRow label="Patient ID">
                            {invoice.patientId}
                        </DetailRow>

                        <DetailRow label="Contact Number">
                            {contactNumber}
                        </DetailRow>

                        <DetailRow label="Email">
                            <span className="break-all">{email}</span>
                        </DetailRow>
                    </DetailSection>

                    {/* Billing Breakdown */}
                    <section className="flex min-w-0 flex-col gap-5 rounded-2xl bg-himalayan-white px-2.5 py-5 2xl:gap-[22px]">
                        <h2 className="flex min-h-[30px] items-center px-1 font-poppins text-lg font-medium text-black 2xl:text-[20px]">
                            Billing Breakdown
                        </h2>

                        <div className="min-w-0 overflow-x-auto rounded-[14px] bg-white py-2.5">
                            <div className="min-w-[420px]">
                                <BreakdownRow
                                    label="Consultation Fee"
                                    value={breakdown.fee}
                                />

                                <BreakdownRow
                                    label="Discount"
                                    value={breakdown.discount}
                                />

                                <BreakdownRow
                                    label="Taxes (GST)"
                                    value={breakdown.gst}
                                />

                                <BreakdownRow
                                    label="Total Amount"
                                    value={breakdown.total}
                                    strong
                                />

                                <BreakdownRow
                                    label="Net Earnings"
                                    value={breakdown.netEarnings}
                                    strong
                                />
                            </div>
                        </div>
                    </section>

                    {/* Payout Details */}
                    <DetailSection title="Payout Details">
                        <DetailRow label="Payout Status">
                            <span className="inline-flex items-center gap-3">
                                <span
                                    aria-hidden="true"
                                    className="h-4 w-4 rounded-full bg-liberty-green"
                                />

                                <span className="font-poppins">
                                    {payout.status}
                                </span>
                            </span>
                        </DetailRow>

                        <DetailRow label="Payout Date">
                            <DateTime date={payout.date} />
                        </DetailRow>

                        <DetailRow label="Settlement ID">
                            {payout.settlementId}
                        </DetailRow>
                    </DetailSection>
                </div>

                {/* Right column: Consultation and payment details. */}
                <div className="flex min-w-0 flex-col gap-4 2xl:gap-[30px]">

                    {/* Consultation Details */}
                    <DetailSection title="Consultation Details">
                        <DetailRow label="Consultation ID">
                            {consultation.id}
                        </DetailRow>

                        <DetailRow label="Consultation Type">
                            <span className="inline-flex items-center gap-3">
                                <img
                                    src={videoCallIcon}
                                    alt=""
                                    aria-hidden="true"
                                    className="h-7 w-7 shrink-0 object-contain"
                                />

                                {consultation.type}
                            </span>
                        </DetailRow>

                        <DetailRow label="Doctor Name">
                            {consultation.doctor}
                        </DetailRow>

                        <DetailRow label="Date & Time">
                            <DateTime
                                date={consultation.date}
                                time={consultation.time}
                            />
                        </DetailRow>

                        <DetailRow label="Duration">
                            {consultation.duration}
                        </DetailRow>
                    </DetailSection>

                    {/* Payment Information */}
                    <DetailSection title="Payment Information">
                        <DetailRow label="Payment Status">
                            <span className="font-poppins">
                                <InvoiceStatus
                                    status={invoice.status}
                                    dotSize="h-4 w-4"
                                />
                            </span>
                        </DetailRow>

                        <DetailRow label="Payment Method">
                            {payment.method}
                        </DetailRow>

                        <DetailRow label="Date & Time">
                            <DateTime
                                date={payment.date}
                                time={payment.time}
                            />
                        </DetailRow>

                        <DetailRow label="Transaction ID">
                            {payment.transactionId}
                        </DetailRow>

                        <DetailRow label="Payment Source">
                            {payment.source}
                        </DetailRow>
                    </DetailSection>
                </div>
            </div>
        </div>
    );
};

export default BillingDetails;
