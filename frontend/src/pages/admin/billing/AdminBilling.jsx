// -------------------------------------------------------- All imports ----------------------------------------------------//
import { useState } from "react";
import Button from "../../../components/common/Button";
import ProviderTabs from "../../../components/admin/providers/ProviderTabs";
import BillingTable from "../../../components/admin/billing/BillingTable";
import InvoiceLogsPanel from "../../../components/admin/billing/InvoiceLogsPanel";
import PayoutDetailPanel from "../../../components/admin/billing/PayoutDetailPanel";
import TransactionDetailsPanel from "../../../components/admin/billing/TransactionDetailsPanel";
import TriggerPayoutModal from "../../../components/modal/admin/TriggerPayoutModal";
import { transactions, invoiceLogs, payouts, claims } from "../../../data/admin/BillingData";
import { getBillingRows, getCardSpacing, getRowKey } from "../../../utils/admin/billing";

// -------------------------------------------------------- Constants ----------------------------------------------------//

// The tabs of the page: the label is the text shown and the name used in billingTables
const billingTabs = [{ label: "Transactions" }, { label: "Provider Payouts" }, { label: "Insurance Claims" }];

// The rows of each tab. triggerChanges = what changes on a row after Trigger Payout
const billingTables = {
    Transactions: { rows: transactions },
    "Provider Payouts": {
        rows: payouts,
        triggerChanges: { pendingPayout: "₹0", settlementStatus: "Settled" },
    },
    "Insurance Claims": {
        rows: claims,
        triggerChanges: { status: "Successful", claimStatus: "Successful" },
    },
};

const AdminBilling = () => {
    // -------------------------------------------------------- All States ----------------------------------------------------//

    // The open tab, the open side panel and the row it shows
    const [activeTab, setActiveTab] = useState(billingTabs?.[0]?.label);
    const [activePanel, setActivePanel] = useState(null);
    const [selectedRow, setSelectedRow] = useState(null);

    // Rows whose payout was triggered, and the confirm popup
    const [triggeredKeys, setTriggeredKeys] = useState([]);
    const [showTriggerModal, setShowTriggerModal] = useState(false);

    // -------------------------------------------------------- Table Data ----------------------------------------------------//

    // The config and the rows of the open tab (rows already include the triggered changes)
    const table = billingTables[activeTab];
    const rows = getBillingRows(table, activeTab, triggeredKeys);

    // The selected row, read from rows so the side panel shows the latest values
    const panelRow = rows.find((row) => row.id === selectedRow?.id);

    // -------------------------------------------------------- Handler Functions ----------------------------------------------------//

    // Opens a side panel for a row
    const openPanel = (panel, row) => {
        setSelectedRow(row);
        setActivePanel(panel);
    };

    // Closes the side panel and the confirm popup
    const closePanel = () => {
        setActivePanel(null);
        setSelectedRow(null);
        setShowTriggerModal(false);
    };

    // Changes the tab and closes the open panel
    const handleTabChange = (tab) => {
        setActiveTab(tab);
        closePanel();
    };

    // Confirm popup: marks the row as triggered
    const handleConfirmTrigger = () => {
        setTriggeredKeys((previous) => [
            ...previous,
            getRowKey(activeTab, selectedRow),
        ]);
        setShowTriggerModal(false);
    };

    return (
        <div className="flex w-full flex-row gap-2 768:gap-6 1024:gap-10">
            {/* ----------------------------------------------- Tabs and Table ----------------------------------------------- */}

            <section
                className={`flex w-full flex-col gap-6 overflow-hidden rounded-2xl bg-himalayan-white px-3 py-6 768:px-8 768:py-8.75 ${getCardSpacing(activePanel)}`}
            >
                <div className="flex w-full flex-wrap items-center justify-between gap-5">
                    {/* Tabs scroll sideways on small screens (scrollbar hidden) */}
                    <div className="max-w-full overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                        <div className="w-max">
                            <ProviderTabs
                                tabs={billingTabs}
                                activeTab={activeTab}
                                onChange={handleTabChange}
                            />
                        </div>
                    </div>

                    {/* Export Report: design only, no functionality */}
                    <Button
                        type="button"
                        variant="primary"
                        size="unstyled"
                        shine
                        className="whitespace-nowrap px-4 py-3.75 font-lato text-base font-normal! 768:px-11 768:text-xl"
                    >
                        Export Report
                    </Button>
                </div>

                {table ? (
                    <div className="w-full overflow-x-auto">
                        <BillingTable
                            activeTab={activeTab}
                            rows={rows}
                            isPanelOpen={Boolean(activePanel)}
                            onOpenPanel={openPanel}
                        />
                    </div>
                ) : (
                    <p className="w-full rounded-[13px] bg-white py-10 text-center font-lato text-base text-armoury">
                        No {activeTab} to show yet.
                    </p>
                )}
            </section>

            {/* ----------------------------------------------- Side Panels ----------------------------------------------- */}

            {/* Half the width on phones, 40% on tablets, from 1024 the panel sits next to the card (contents removes this wrapper) */}
            {activePanel && (
                <div className="flex w-1/2 shrink-0 768:w-2/5 1024:contents">
                    {activePanel === "details" && (
                        <TransactionDetailsPanel
                            transaction={panelRow}
                            onClose={closePanel}
                        />
                    )}

                    {activePanel === "invoice" && (
                        <InvoiceLogsPanel
                            logs={invoiceLogs}
                            onClose={closePanel}
                        />
                    )}

                    {(activePanel === "payout" || activePanel === "claim") && (
                        <PayoutDetailPanel
                            type={activePanel}
                            row={panelRow}
                            onClose={closePanel}
                            onTrigger={() => setShowTriggerModal(true)}
                            disabled={triggeredKeys.includes(
                                getRowKey(activeTab, selectedRow)
                            )}
                        />
                    )}
                </div>
            )}

            {/* ----------------------------------------------- Trigger Payout Popup ----------------------------------------------- */}

            {showTriggerModal && (
                <TriggerPayoutModal
                    onCancel={() => setShowTriggerModal(false)}
                    onConfirm={handleConfirmTrigger}
                />
            )}
        </div>
    );
};

export default AdminBilling;