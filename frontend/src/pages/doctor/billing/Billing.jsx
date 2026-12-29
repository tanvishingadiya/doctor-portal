import InvoiceActionDialog from "../../../components/doctor/billing/InvoiceActionDialog";
// Imports
import { useEffect, useState, useSyncExternalStore } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";

import BillingFilters from "../../../components/doctor/billing/BillingFilters";
import InvoiceCards from "../../../components/doctor/billing/InvoiceCards";
import InvoiceTable from "../../../components/doctor/billing/InvoiceTable";
import SummaryCard from "../../../components/doctor/billing/SummaryCard";

import { downloadInvoice, getBillingSummary, getInvoices, summaryValue, toInvoiceFilters } from "../../../services/doctor/billingService";
import { authStore } from "../../../services/store/authStore";

// Static configuration for the four billing summary cards.
const summaryCards = [
    {
        key: "paid",
        title: "Paid",
        subtitle: "Amount Received",
        tone: "orange",
    },
    {
        key: "outstanding",
        title: "Outstanding",
        subtitle: "Pending Payments",
        tone: "green",
    },
    {
        key: "claims",
        title: "Claims in Progress",
        subtitle: "Insurance Under Review",
        tone: "violet",
    },
    {
        key: "earnings",
        title: "Total Earnings",
        subtitle: "Before Deductions",
        tone: "blue",
    },
];

// Main Billing page.
const Billing = () => {
    // Used to navigate to the selected invoice's details page.
    const navigate = useNavigate();

    const session = useSyncExternalStore(authStore.subscribe, authStore.getSession, () => null);
    const sessionKey = session?.sessionId || session?.user.id;

    // Store the currently selected filter values.
    const [filters, setFilters] = useState({
        date: "",
        status: "",
        type: "",
        payment: "",
        search: "",
    });

    const [page, setPage] = useState(1);
    const query = { ...toInvoiceFilters({ ...filters, search: filters.search.trim() }), page, limit: 10 };
    useEffect(() => {
        if (!filters.date) return;
        let timer;
        const scheduleRefresh = () => {
            const midnight = new Date();
            midnight.setHours(24, 0, 0, 0);
            timer = setTimeout(() => {
                setPage(1);
                setFilters(current => ({ ...current }));
                scheduleRefresh();
            }, midnight.getTime() - Date.now());
        };
        scheduleRefresh();
        return () => clearTimeout(timer);
    }, [filters.date]);
    const invoiceList = useQuery({
        queryKey: ["doctor", "billing", sessionKey, "invoices", query],
        queryFn: ({ signal }) => getInvoices(query, signal),
        enabled: Boolean(sessionKey),
        retry: false,
    });
    const summary = useQuery({
        queryKey: ["doctor", "billing", sessionKey, "summary"],
        queryFn: ({ signal }) => getBillingSummary(signal),
        enabled: Boolean(sessionKey),
        retry: false,
    });
    const openInvoice = (invoice) => navigate(`/doctor/billing/${encodeURIComponent(invoice.id)}`);

    // Update one filter without changing the other filter values.
    const updateFilter = (key, value) => {
        setPage(1);
        setFilters((previous) => ({
            ...previous,
            [key]: value,
        }));
    };

    const filteredInvoices = invoiceList.data?.rows || [];
    const pagination = invoiceList.data?.pagination;

    const [selected, setSelected] = useState(null);
    const [notice, setNotice] = useState("");
    const handleAction = async (action, invoice) => {
        setNotice("");
        if (action === "view") return openInvoice(invoice);
        if (action === "download") {
            try {
                await downloadInvoice(invoice);
            } catch {
                setNotice("Could not download the invoice. Please try again.");
            }
            return;
        }
        setSelected({ action, invoice, sessionKey });
    };

    return (
        <div className="flex w-full min-w-0 max-w-full flex-col gap-6 2xl:gap-[39px]">

            {/* Display the four billing summary cards. */}
            <section
                aria-label="Billing overview"
                className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 2xl:gap-[42px]"
            >
                {summaryCards.map((card) => (
                    <SummaryCard
                        key={card.key}
                        title={card.title}
                        subtitle={card.subtitle}
                        tone={card.tone}
                        value={summaryValue(summary.data, card.key)}
                    />
                ))}
            </section>

            {!sessionKey && <p role="status">Sign in as a doctor to view billing.</p>}
            {summary.isError && <p role="alert">{summary.error.response?.data?.message || summary.error.message}</p>}

            {/* Invoice list and its filter controls. */}
            <section className="flex min-w-0 flex-col gap-4 rounded-2xl bg-himalayan-white p-2.5 sm:p-4 2xl:gap-[28px] 2xl:p-[13px]">

                <h2 className="flex min-h-[49px] items-center px-1 font-poppins text-lg font-medium text-black 2xl:text-[20px]">
                    Invoice List
                </h2>

                {notice && <p role="status">{notice}</p>}
                {selected && selected.sessionKey === sessionKey && <InvoiceActionDialog {...selected}
                    onClose={message => { setSelected(null); setNotice(message || ""); }} />}
                <BillingFilters
                    date={filters.date}
                    status={filters.status}
                    type={filters.type}
                    payment={filters.payment}
                    search={filters.search}
                    onFilterChange={updateFilter}
                    onSearchChange={(value) =>
                        updateFilter("search", value)
                    }
                />

                {sessionKey && invoiceList.isPending && <p role="status">Loading invoices…</p>}
                {invoiceList.isError && <p role="alert">{invoiceList.error.response?.data?.message || invoiceList.error.message}</p>}

                {invoiceList.isSuccess && <>
                <InvoiceCards
                    invoices={filteredInvoices}
                    onOpen={openInvoice}
                    onAction={handleAction}
                />

                {/* Table layout for larger screens. */}
                <InvoiceTable
                    invoices={filteredInvoices}
                    onOpen={openInvoice}
                    onAction={handleAction}
                />
                </>}
                {sessionKey && (page > 1 || pagination?.has_more) && (
                    <nav aria-label="Invoice pages" className="flex items-center justify-center gap-4 py-2 text-sm">
                        <button type="button" disabled={page === 1 || invoiceList.isFetching}
                            className="rounded-lg border px-3 py-2 disabled:opacity-40"
                            onClick={() => setPage(page - 1)}>Previous</button>
                        <span aria-live="polite">Page {page}</span>
                        <button type="button" disabled={!pagination?.has_more || invoiceList.isFetching}
                            className="rounded-lg border px-3 py-2 disabled:opacity-40"
                            onClick={() => setPage(page + 1)}>Next</button>
                    </nav>
                )}
            </section>
        </div>
    );
};

export default Billing;
