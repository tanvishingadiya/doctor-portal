// -------------------------------------------------------- All imports ----------------------------------------------------//
import { useState } from "react";
import AdminLogFilters from "../../../components/admin/adminlogs/Adminlogfilters.jsx";
import AdminLogTable from "../../../components/admin/adminlogs/Adminlogtable.jsx";
import AdminAuditLogDetails from "../../../components/admin/adminlogs/Adminauditlogdetails.jsx";

const AdminLogs = () => {
    // -------------------------------------------------------- Component State ------------------------------------------------//
    const [showDetails, setShowDetails] = useState(false);

    return (
        <div
            onClick={() => setShowDetails(false)}
            className="w-full min-h-screen bg-white flex overflow-x-hidden font-poppins"
        >
            {/* ----------------------------------------------- Main Content Area ----------------------------------------------- */}
            <div
                className={`flex-1 min-w-0 p-4 sm:p-6 lg:pl-0 lg:py-[2.2%] ${
                    showDetails ? "lg:pr-3 lg:mr-[360px] xl:mr-[400px]" : "lg:pr-[3%]"
                }`}
            >
                <div className="bg-himalayan-white rounded-[16px] p-4 sm:p-6 lg:px-[3.2%] lg:py-[2.4%] flex flex-col gap-6 lg:gap-[35px]">
                    {/* filters */}
                    <AdminLogFilters />

                    {/* logs table */}
                    <div onClick={(e) => e.stopPropagation()}>
                        <AdminLogTable onView={() => setShowDetails(true)} />
                    </div>
                </div>
            </div>

            {/* ----------------------------------------------- Audit Log Details Drawer ----------------------------------------------- */}
            {showDetails && <AdminAuditLogDetails onClose={() => setShowDetails(false)} />}
        </div>
    );
};

export default AdminLogs;