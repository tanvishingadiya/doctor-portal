// -------------------------------------------------------- All imports ----------------------------------------------------//
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import ProviderTabs from "../../../components/admin/providers/ProviderTabs";
import ProviderTable from "../../../components/admin/providers/ProviderTable";
import SearchInput from "../../../components/admin/common/SearchInput";
import AddButton from "../../../components/admin/AddButton";
import { providers } from "../../../data/admin/ProvidersData";

// ---- Filter tabs: the names are fixed, so they stay here and not in the dummy data ----
const providerTabs = [
    { label: "All" },
    { label: "Pending Verifications" },
    { label: "Approved" },
    { label: "Suspended" },
    { label: "Rejected" },
    { label: "Expiring License" },
];

const AdminProviders = () => {
    // -------------------------------------------------------- All States ----------------------------------------------------//

    const navigate = useNavigate();

    // The "All" tab is selected when the page opens
    const [activeTab, setActiveTab] = useState(providerTabs?.[0]?.label);
    const [search, setSearch] = useState("");

    // -------------------------------------------------------- Handler Functions ----------------------------------------------------//

    // Approve, Edit and Reject icons: the status is changed on the details page, so all of them open that provider's details
    const handleOpenDetails = (provider) => navigate(`/admin/providers/${provider?.id}`);

    return (
        <section className="w-full rounded-2xl bg-himalayan-white p-4 768:p-6">
            {/* ----------------------------------------------- Add Provider Button ----------------------------------------------- */}

            <div className="flex w-full justify-end">
                <AddButton label="Add Provider" onClick={() => navigate("/admin/providers/add")} />
            </div>

            {/* ----------------------------------------------- Tabs and Search ----------------------------------------------- */}

            <div className="mt-4 flex w-full flex-col gap-4 1024:flex-row 1024:items-center 1024:justify-between 1024:gap-6">
                {/* Tabs scroll sideways on small screens (scrollbar hidden), from 1024 they fit */}
                <div className="w-full overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden 1024:w-auto">
                    <div className="w-max">
                        {/* The selected tab is a little bigger than the others (18px from 1024) */}
                        <ProviderTabs tabs={providerTabs} activeTab={activeTab} onChange={setActiveTab} activeClassName="1024:text-lg" />
                    </div>
                </div>

                <div className="w-full 1024:w-1/3 1024:shrink-0">
                    <SearchInput variant="fluid" value={search} onChange={setSearch} placeholder="Search Notifications" borderClassName="border-bellflower-blue" />
                </div>
            </div>

            {/* ----------------------------------------------- Table (scrolls sideways inside ProviderTable) ----------------------------------------------- */}

            <div className="mt-6 w-full">
                <ProviderTable
                    providers={providers}
                    onApprove={handleOpenDetails}
                    onEdit={handleOpenDetails}
                    onReject={handleOpenDetails}
                />
            </div>

            {/* ----------------------------------------------- Empty message ----------------------------------------------- */}

            {providers?.length === 0 && (
                <p className="mt-6 text-center font-lato text-sm text-textGrey 768:text-[16px]">
                    No providers found
                </p>
            )}
        </section>
    );
};

export default AdminProviders;