// -------------------------------------------------------- All Imports ---------------------------------------------------- //
import { useState } from "react";
import { useParams } from "react-router-dom";
import { getPatientDetails } from "../../../data/admin/PatientsData";
import ResetAccessModal from "../../../components/admin/patients/ResetAccessModal";
import SuspendAccountModal from "../../../components/admin/patients/SuspendAccountModal";
import avatar from "../../../assets/images/patient/profile.png";
import Breadcrumb from "../../../components/admin/common/Breadcrumb";
import AdminButton from "../../../components/admin/common/AdminButton";
import ShineButton from "../../../components/common/Button";
import RestrictionNotice from "../../../components/admin/common/RestrictionNotice";
import { SectionHeading, InfoList } from "../../../components/admin/common/DetailSection";

// -------------------------------------------------------- Main Component ---------------------------------------------------- //

const AdminPatientDetails = () => {
    // ---------------------------------------------------- Hooks & Modal States ---------------------------------------------------- //

    // Reads the patient ID from the URL and loads their details from the static data
    const { id } = useParams();
    const patient = getPatientDetails(id);

    // Controls whether the Reset Access or Suspend Account popup is open
    const [resetOpen, setResetOpen] = useState(false);
    const [suspendOpen, setSuspendOpen] = useState(false);

    return (
        <div className="w-full px-0 768:px-4 1024:px-6">
            {/* ----------------------------------------------- Breadcrumb ----------------------------------------------- */}

            {/* Top trail linking back to the main Patients list */}
            <Breadcrumb
                items={[
                    { label: "Patients", to: "/admin/patients" },
                    { label: "Patient Details" },
                ]}
            />

            {/* ----------------------------------------------- Patient Profile Card ----------------------------------------------- */}

            <section className="mt-6 flex flex-col items-center gap-[14px] rounded-2xl bg-himalayan-white px-5 py-6 768:mt-[30px] 768:px-10 768:py-9">
                {/* Header row: avatar and patient name on the left, status action button on the right */}
                <div className="flex w-full flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-5 768:gap-[54px]">
                        <img
                            src={avatar}
                            alt={patient?.name || "Patient Avatar"}
                            className="h-[72px] w-[72px] rounded-full object-cover 768:h-[97px] 768:w-[97px]"
                        />
                        <p className="font-lato text-[20px] font-medium text-black 768:text-[24px]">
                            {patient?.name}
                        </p>
                    </div>

                    {/* Shows Suspend Account when the patient is Active, otherwise shows Reset Access */}
                    {(patient?.status || "Active") === "Active" ? (
                        <AdminButton
                            type="button"
                            variant="softDanger"
                            className="h-[50px] px-6 text-base 768:text-lg"
                            onClick={() => setSuspendOpen(true)}
                        >
                            Suspend Account
                        </AdminButton>
                    ) : (
                        <AdminButton
                            type="button"
                            variant="mint"
                            className="h-[50px] px-6 text-base 768:text-lg"
                            onClick={() => setResetOpen(true)}
                        >
                            Reset Access
                        </AdminButton>
                    )}
                </div>

                {/* Section title above the patient info rows */}
                <SectionHeading>Patient Details</SectionHeading>

                {/* Key-value summary rows for registration date, status, last activity, and visit count */}
                <InfoList
                    labelWidth={176}
                    rows={[
                        { label: "Registration Date:", value: patient?.registered },
                        { label: "Active Status :", value: patient?.status || "Active" },
                        { label: "Last Active :", value: patient?.lastActive },
                        { label: "Total Visits:", value: patient?.visits },
                    ]}
                />

                {/* Divider line separating the info rows from the bottom save button */}
                <hr className="w-full border-t border-ghost" />

                {/* ----------------------------------------------- Save Action ----------------------------------------------- */}

                <div className="flex w-full items-center justify-center">
                    <ShineButton
                        type="submit"
                        variant="primary"
                        size="md"
                        shine={true}
                        className="flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-[15px] bg-biloxi-blue py-3.75 font-poppins text-[18px] font-normal text-white hover:bg-primaryBlueHover 768:w-1/4 1920:w-[13.2%]"
                    >
                        <span>Save Changes</span>
                    </ShineButton>
                </div>
            </section>

            {/* ----------------------------------------------- Privacy Notice ----------------------------------------------- */}

            {/* Bottom notice reminding admins that medical records stay restricted */}
            <RestrictionNotice message="Admins cannot view or edit medical records" className="mt-10 768:mt-[60px]" />

            {/* ----------------------------------------------- Modals ----------------------------------------------- */}

            {/* Popup for restoring a suspended patient's access */}
            <ResetAccessModal
                open={resetOpen}
                onClose={() => setResetOpen(false)}
                onConfirm={() => setResetOpen(false)}
            />

            {/* Popup for suspending an active patient account */}
            <SuspendAccountModal
                open={suspendOpen}
                onClose={() => setSuspendOpen(false)}
                onConfirm={() => setSuspendOpen(false)}
            />
        </div>
    );
};

// -------------------------------------------------------- Export ---------------------------------------------------- //
export default AdminPatientDetails;