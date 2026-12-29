// --------------------------------------------------------- All Imports --------------------------------------------------------- //
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";

import Breadcrumb from "../../../components/admin/common/Breadcrumb";
import AuditLogCard from "../../../components/admin/compliance/AuditLogCard";
import AuditLogDetailsPanel from "../../../components/admin/compliance/AuditLogDetailsPanel";
import ConfirmModal from "../../../components/modal/admin/ConfirmModal";
import adminComplianceData from "../../../data/admin/AdminComplianceData";
import verifyIcon from "../../../assets/icons/admin/approve_badge.svg";

// --------------------------------------------------------- Audit Logs Page --------------------------------------------------------- //
const AdminAuditLogs = () => {
    // Restore an overview selection and track records and pending verification locally.
    const { state } = useLocation();
    const [auditRecords, setAuditRecords] = useState(adminComplianceData.auditLogs);
    const [selectedRecord, setSelectedRecord] = useState(
        () => state?.selectedRecord ?? null,
    );
    const [recordToVerify, setRecordToVerify] = useState(null);

    // Mark the chosen license as verified and update its open detail panel if needed.
    const confirmVerification = () => {
        const verifiedRecord = {
            ...recordToVerify,
            status: "Verified",
            action: "License Verified",
            previousStatus: "Uploaded",
            updatedStatus: "Verified",
            currentStatus: "Verified",
        };
        setAuditRecords((records) =>
            records.map((record) =>
                record.id === verifiedRecord.id ? verifiedRecord : record,
            ),
        );
        setSelectedRecord((record) =>
            record?.id === verifiedRecord.id ? verifiedRecord : record,
        );
        setRecordToVerify(null);
    };

    return (
        <div className="relative min-h-full min-w-0">
            {/* Display the complete audit history and its breadcrumb navigation. */}
            <main className="flex min-w-0 flex-col gap-6 px-4 py-5 font-lato text-black 640:px-5 640:py-6 1280:pl-5 1280:pr-0">
                <Breadcrumb
                    items={[
                        { label: "Compliance", to: "/admin/compliance" },
                        { label: "Audit Logs" },
                    ]}
                />
                <section className="flex min-w-0 flex-1 flex-col gap-5 rounded-[16px] bg-himalayan-white p-4 640:p-5">
                    <h2 className="font-poppins text-[20px] font-medium text-black">
                        Audit Logs
                    </h2>
                    {/* Keep the four-card row horizontally scrollable on smaller screens. */}
                    <div className="min-w-0 flex-1 overflow-x-auto pb-2">
                        <div className="grid min-w-[1305px] grid-cols-4 gap-4 640:gap-[35px]">
                            {auditRecords.map((record) => (
                                <AuditLogCard
                                    key={record.id}
                                    record={record}
                                    onView={setSelectedRecord}
                                    onVerify={setRecordToVerify}
                                />
                            ))}
                        </div>
                    </div>
                  
                </section>
            </main>
            {/* Open audit details or ask for confirmation before verifying a license. */}
            {selectedRecord && (
                <AuditLogDetailsPanel
                    record={selectedRecord}
                    onClose={() => setSelectedRecord(null)}
                />
            )}
            {recordToVerify && (
                <ConfirmModal
                    config={{
                        icon: verifyIcon,
                        title: "Verify License",
                        confirmLabel: "Approve",
                        confirmStyle: "bg-biloxi-blue",
                    }}
                    message={`Are you sure you want to approve ${recordToVerify.provider}’s license?`}
                    onCancel={() => setRecordToVerify(null)}
                    onConfirm={() => setRecordToVerify(null)}
                />
            )}
        </div>
    );
};

export default AdminAuditLogs;
