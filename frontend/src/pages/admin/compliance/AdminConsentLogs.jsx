// --------------------------------------------------------- All Imports --------------------------------------------------------- //
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";

import Breadcrumb from "../../../components/admin/common/Breadcrumb";
import ConsentRecordPanel from "../../../components/admin/compliance/ConsentRecordPanel";
import ConsentLogCard from "../../../components/admin/compliance/ConsentLogCard";
import adminComplianceData from "../../../data/admin/AdminComplianceData";

// --------------------------------------------------------- Consent Logs Page --------------------------------------------------------- //
const AdminConsentLogs = () => {
    // Initialize the detail panel from navigation state when opened from the overview.
    const { state } = useLocation();
    const [selectedRecord, setSelectedRecord] = useState(
        () => state?.selectedRecord ?? null,
    );
    return (
        <div className="relative min-h-full min-w-0">
            {/* Breadcrumb, full consent record grid, and return navigation. */}
            <main className="flex min-w-0 flex-col gap-6 px-4 py-5 font-lato text-black 640:px-5 640:py-6 1280:pl-5 1280:pr-0">
                <Breadcrumb
                    items={[
                        { label: "Compliance", to: "/admin/compliance" },
                        { label: "Consent Logs" },
                    ]}
                />
                <section className="flex min-w-0 flex-1 flex-col gap-5 rounded-[16px] bg-himalayan-white p-4 640:p-5">
                    <h2 className="font-poppins text-[20px] font-medium text-black">Consent Logs</h2>
                    {/* Expanded consent cards use 341x227 dimensions and wrap into rows. */}
                    <div className="grid min-w-0 grid-cols-1 gap-x-[29px] gap-y-[35px] 640:grid-cols-[repeat(auto-fill,341px)]">
                        {adminComplianceData.consentLogs.map((record) => (
                            <ConsentLogCard
                                key={record.id}
                                record={record}
                                onView={setSelectedRecord}
                                sizeVariant="expanded"
                            />
                        ))}
                    </div>
                    
                </section>
            </main>
            {/* Selecting a record opens its full consent details in a side panel. */}
            {selectedRecord && (
                <ConsentRecordPanel
                    record={selectedRecord}
                    onClose={() => setSelectedRecord(null)}
                />
            )}
        </div>
    );
};

export default AdminConsentLogs;
