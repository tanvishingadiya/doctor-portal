// -------------------------------------------------------- All Imports ---------------------------------------------------- //
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { patients as initialPatients } from "../../../data/admin/PatientsData";
import PatientTable from "../../../components/admin/patients/PatientTable";
import SuspendAccountModal from "../../../components/admin/patients/SuspendAccountModal";
import SearchInput from "../../../components/admin/common/SearchInput";
import AddButton from "../../../components/admin/AddButton";

// -------------------------------------------------------- Main Component ---------------------------------------------------- //

const AdminPatients = () => {
    // Used to navigate to the Add Patient page
    const navigate = useNavigate();

    // Tracks which patient is selected for the suspend confirmation popup (null = modal closed)
    const [toSuspend, setToSuspend] = useState(null);

    return (
        <section className="w-full rounded-2xl bg-himalayan-white p-4 768:p-6">
            {/* ----------------------------------------------- Header Controls ----------------------------------------------- */}

            {/* Search bar and Add Patient button aligned to the right on larger screens */}
            <div className="flex w-full flex-col gap-3 420:flex-row 420:items-center 420:justify-end 420:gap-4">
                <SearchInput
                    borderClassName="border-bellflower-blue"
                    placeholder="Search patient"
                />
                <AddButton
                    label="Add Patient"
                    onClick={() => navigate("/admin/patients/add")}
                />
            </div>

            {/* ----------------------------------------------- Patients Table ----------------------------------------------- */}

            <div className="mt-6 w-full">
                <PatientTable patients={initialPatients} onSuspend={setToSuspend} />
            </div>

            {/* Empty state message shown if the patient list has no records */}
            {initialPatients?.length === 0 && (
                <p className="mt-6 text-center font-lato text-sm text-textGrey 768:text-[16px]">
                    No patients found
                </p>
            )}

            {/* ----------------------------------------------- Suspend Modal ----------------------------------------------- */}

            {/* Opens when a row's suspend icon is clicked; closes when cancelled or confirmed */}
            <SuspendAccountModal
                open={Boolean(toSuspend)}
                onClose={() => setToSuspend(null)}
                onConfirm={() => setToSuspend(null)}
            />
        </section>
    );
};

// -------------------------------------------------------- Export ---------------------------------------------------- //
export default AdminPatients;