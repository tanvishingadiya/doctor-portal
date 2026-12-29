// --------------------------------------------------------- All Imports --------------------------------------------------------- //
import adminComplianceData from "../../../data/admin/AdminComplianceData";
import ComplianceSection from "../../../components/admin/compliance/ComplianceSection";
import LicenseVerification from "../../../components/admin/compliance/LicenseVerification";
import ConsentLogCard from "../../../components/admin/compliance/ConsentLogCard";
import ExpiryCard from "../../../components/admin/compliance/ExpiryCard";
import AuditLogCard from "../../../components/admin/compliance/AuditLogCard";

// --------------------------------------------------------- Compliance Overview --------------------------------------------------------- //
const AdminCompliances = () => {
    return (
        // The overview grid groups license, consent, expiry, and audit summaries.
        <main className="grid min-w-0 grid-cols-[repeat(auto-fit,minmax(min(100%,34rem),1fr))] auto-rows-auto gap-[41px] font-lato text-black 640:gap-7 -mx-3 px-2 768:-mx-6 768:px-7.5 1024:-mx-[31px] 1024:-mt-6 1024:gap-[41px] 1024:pt-[57px] 1024:px-7.5">
            <ComplianceSection title="License Verification">
                <LicenseVerification />
            </ComplianceSection>

            {/* --------------------------------------------------------- Consent Log Preview --------------------------------------------------------- */}
            {/* Preview recent consent records and link to the complete consent log. */}
            <ComplianceSection title="Consent Logs" titleTo="/admin/compliance/consent-logs">
                <div className="grid w-full min-w-0 grid-cols-1 gap-5 640:grid-cols-[repeat(2,minmax(0,1fr))] 640:gap-[35px] 640:pr-[14px] [&>*]:min-w-0">
                    {adminComplianceData.consentLogs.slice(0, 2).map((record) => (
                        <ConsentLogCard
                            key={record.id}
                            record={record}
                        />
                    ))}
                </div>
            </ComplianceSection>

            {/* --------------------------------------------------------- License Expiry Preview --------------------------------------------------------- */}
            {/* Preview license expiry records, with one featured entry showing extra details. */}
            <ComplianceSection title="Expiry Tracking" titleTo="/admin/compliance/expiry-tracking">
                <div className="grid w-full min-w-0 grid-cols-1 gap-5 640:grid-cols-2 640:gap-7 1024:gap-[35px] [&>*]:min-w-0">
                    <div className="flex min-w-0 w-full flex-col gap-5 640:gap-7 1024:gap-[35px]">
                        {adminComplianceData.expiryTracking.slice(0, 2).map((record) => (
                            <ExpiryCard key={record.id} record={record} />
                        ))}
                    </div>

                    <ExpiryCard
                        record={adminComplianceData.expiryTracking[2]}
                        featured
                    />
                </div>
            </ComplianceSection>

            {/* --------------------------------------------------------- Audit Log Preview --------------------------------------------------------- */}
            {/* Preview recent license audit events and link to the full audit history. */}
            <ComplianceSection title="Audit Logs" titleTo="/admin/compliance/audit-logs">
                <div className="grid w-full min-w-0 grid-cols-1 gap-4 640:grid-cols-2 640:gap-5 1024:gap-[35px] [&>*]:min-w-0">
                    {adminComplianceData.auditLogs.slice(0, 4).map((record) => (
                        <AuditLogCard
                            key={record.id}
                            record={record}
                        />
                    ))}
                </div>
            </ComplianceSection>
        </main>
    );
};

export default AdminCompliances;
