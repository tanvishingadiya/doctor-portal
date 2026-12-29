// -------------------------------------------------------- All Imports ---------------------------------------------------- //
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { prescriptions } from "../../../data/admin/PrescriptionsData";
import SearchInput from "../../../components/admin/common/SearchInput";
import PrescriptionTable from "../../../components/admin/prescriptions/PrescriptionTable";
import FlagActivityModal from "../../../components/admin/prescriptions/FlagActivityModal";

// -------------------------------------------------------- Main Component ---------------------------------------------------- //

const AdminPrescriptions = () => {
    // Used to open the individual prescription details page when the view icon is clicked
    const navigate = useNavigate();

    // Tracks which prescription was clicked for flagging (null = modal stays closed)
    const [toFlag, setToFlag] = useState(null);

    return (
        <div className="w-full rounded-2xl bg-himalayan-white p-4 768:p-6">
            {/* ----------------------------------------------- Search Bar ----------------------------------------------- */}

            {/* Search input aligned to the right on larger screens */}
            <div className="flex w-full flex-col gap-3 420:flex-row 420:items-center 420:justify-end 420:gap-4">
                <SearchInput
                    borderClassName="border-bellflower-blue"
                    placeholder="Search patient"
                />
            </div>

            {/* ----------------------------------------------- Prescriptions Table ----------------------------------------------- */}

            {/* Horizontal scroll wrapper so wide columns don't squish on mobile */}
            <div className="mt-6 w-full overflow-x-auto">
                <PrescriptionTable
                    rows={prescriptions}
                    onView={(prescription) => navigate(`/admin/prescriptions/${prescription?.id}`)}
                    onFlag={setToFlag}
                />
            </div>

            {/* Fallback message shown if there are no prescription records */}
            {prescriptions?.length === 0 && (
                <p className="mt-6 text-center font-lato text-[16px] text-dim-grey">No prescriptions found</p>
            )}

            {/* ----------------------------------------------- Flag Modal ----------------------------------------------- */}

            {/* Opens when a row's flag icon is clicked; closes when cancelled or submitted */}
            <FlagActivityModal
                open={Boolean(toFlag)}
                onClose={() => setToFlag(null)}
                onConfirm={() => setToFlag(null)}
            />
        </div>
    );
};

// -------------------------------------------------------- Export ---------------------------------------------------- //
export default AdminPrescriptions;