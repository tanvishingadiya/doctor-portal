// --------------------------------------------------------- All Imports --------------------------------------------------------- //
import { useState } from "react";
import { useLocation } from "react-router-dom";

import Breadcrumb from "../../../components/admin/common/Breadcrumb";
import ExpiryCard from "../../../components/admin/compliance/ExpiryCard";
import LicenseExpiryDetailsPanel from "../../../components/admin/compliance/LicenseExpiryDetailsPanel";
import ConfirmModal from "../../../components/modal/admin/ConfirmModal";
import adminComplianceData from "../../../data/admin/AdminComplianceData";
import suspendIcon from "../../../assets/icons/admin/suspend_circle.svg";

// --------------------------------------------------------- Expiry Tracking Page --------------------------------------------------------- //
const AdminExpiryTracking = () => {
    // Restore a selected record passed from the compliance overview, if present.
    const { state } = useLocation();
    const expiryRecords = adminComplianceData.expiryTracking;
    const [selectedRecord, setSelectedRecord] = useState(
        () => state?.selectedRecord ?? null,
    );
    const [recordToSuspend, setRecordToSuspend] = useState(null);

    return (
        <div className="relative min-h-full min-w-0">
            {/* Show all license expiry records in the established four-card row. */}
            <main className="flex min-w-0 flex-col gap-6 px-4 py-5 font-lato text-black 640:px-5 640:py-6 1280:pl-5 1280:pr-0">
                <Breadcrumb
                    items={[
                        { label: "Compliance", to: "/admin/compliance" },
                        { label: "Expiry Tracking" },
                    ]}
                />
                <section className="flex min-w-0 flex-1 flex-col gap-5 rounded-[16px] bg-himalayan-white p-4 640:p-5">
                    <h2 className="font-poppins text-[20px] font-medium text-black">
                        Expiry Tracking
                    </h2>
                    {/* Horizontal scrolling preserves the fixed-width card layout on narrow screens. */}
                    <div className="min-w-0 flex-1 overflow-x-auto pb-2">
                        <div className="grid min-w-[1305px] grid-cols-4 gap-4 640:gap-[35px]">
                            {expiryRecords.map((record) => (
                                <ExpiryCard
                                    key={record.id}
                                    record={record}
                                    detailed
                                    onView={setSelectedRecord}
                                    onSuspend={setRecordToSuspend}
                                />
                            ))}
                        </div>
                    </div>

                </section>
            </main>
            {/* Show selected license details and request confirmation before suspension. */}
            {selectedRecord && (
                <LicenseExpiryDetailsPanel
                    record={selectedRecord}
                    onClose={() => setSelectedRecord(null)}
                />
            )}
            {recordToSuspend && (
                <ConfirmModal
                    config={{
                        icon: suspendIcon,
                        title: "Suspend Provider",
                        confirmLabel: "Suspend",
                        confirmStyle: "bg-whero-red",
                    }}
                    message={`Are you sure you want to suspend ${recordToSuspend.provider}?`}
                    onCancel={() => setRecordToSuspend(null)}
                    onConfirm={() => setRecordToSuspend(null)}
                />
            )}
        </div>
    );
};

export default AdminExpiryTracking;
