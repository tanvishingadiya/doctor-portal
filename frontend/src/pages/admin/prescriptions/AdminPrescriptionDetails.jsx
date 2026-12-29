// -------------------------------------------------------- All Imports ---------------------------------------------------- //
import { useState } from "react";
import { useParams } from "react-router-dom";
import { getPrescription } from "../../../data/admin/PrescriptionsData";
import Breadcrumb from "../../../components/admin/common/Breadcrumb";
import AdminButton from "../../../components/admin/common/AdminButton";
import RestrictionNotice from "../../../components/admin/common/RestrictionNotice";
import { SectionHeading, InfoList } from "../../../components/admin/common/DetailSection";
import FlagAlert from "../../../components/admin/prescriptions/FlagAlert";
import FlagActivityModal from "../../../components/admin/prescriptions/FlagActivityModal";
import avatar from "../../../assets/images/doctor/patient_avatar.png";

// -------------------------------------------------------- Main Component ---------------------------------------------------- //

const AdminPrescriptionDetails = () => {
    // ---------------------------------------------------- Hooks & Modal State ---------------------------------------------------- //

    // Reads the prescription ID from the URL and looks up the matching record
    const { id } = useParams();
    const p = getPrescription(id);

    // Controls whether the Flag Activity confirmation popup is open
    const [flagOpen, setFlagOpen] = useState(false);

    return (
        <div className="w-full px-0 768:px-4 1024:px-6">
            {/* ----------------------------------------------- Breadcrumb ----------------------------------------------- */}

            {/* Top navigation trail linking back to the main Prescriptions list */}
            <Breadcrumb
                items={[
                    { label: "Prescriptions", to: "/admin/prescriptions" },
                    { label: "Prescription Details" },
                ]}
            />

            {/* ----------------------------------------------- Prescription Card ----------------------------------------------- */}

            <section className="mt-6 flex flex-col items-center gap-[14px] rounded-2xl bg-himalayan-white px-5 py-6 768:mt-[30px] 768:px-10 768:py-9">
                {/* Header row: patient avatar on the left with the prescription ID and patient name beside it */}
                <div className="flex w-full items-center gap-4 768:gap-[54px]">
                    <img
                        src={avatar}
                        alt={p?.patient || "Patient Avatar"}
                        className="h-[72px] w-[72px] shrink-0 rounded-full object-cover 768:h-[97px] 768:w-[97px]"
                    />
                    <div className="min-w-0">
                        <p className="font-lato text-[20px] font-medium text-black 768:text-[24px]">
                            Prescription ID: {p?.rx}
                        </p>
                        <p className="font-lato text-[16px] text-palladium 768:text-[18px]">
                            {p?.patient}
                        </p>
                    </div>
                </div>

                {/* ----------------------------------------------- Prescription Details ----------------------------------------------- */}

                <SectionHeading>Prescription Details</SectionHeading>
                <InfoList
                    labelWidth={200}
                    rows={[
                        { label: "Provider:", value: p?.provider },
                        { label: "Date Issued:", value: p?.issued },
                        { label: "Medication:", value: p?.medication },
                    ]}
                />

                {/* ----------------------------------------------- Pattern Monitoring ----------------------------------------------- */}

                {/* Usage stats comparing this provider's recent prescription count against the platform average */}
                <SectionHeading>Pattern Monitoring</SectionHeading>
                <InfoList
                    labelWidth={400}
                    rows={[
                        { label: "Prescriptions by provider (last 7 days):", value: p?.pattern?.byProvider },
                        { label: "Average per provider:", value: p?.pattern?.average },
                        { label: "Status:", value: p?.pattern?.status },
                    ]}
                />

                {/* ----------------------------------------------- Flags Section ----------------------------------------------- */}

                <SectionHeading>Flags</SectionHeading>
                {/* Shows yellow warning banners for each flag on this prescription, or a fallback line if clean */}
                <div className="flex w-full flex-col gap-3">
                    {(p?.flags?.length ?? 0) > 0 ? (
                        p?.flags?.map((f, index) => <FlagAlert key={`${f}-${index}`} text={f} />)
                    ) : (
                        <p className="font-lato text-[16px] text-dim-grey">No flags</p>
                    )}
                </div>

                {/* Divider line above the bottom action button */}
                <hr className="w-full border-t border-ghost" />

                {/* ----------------------------------------------- Bottom Action ----------------------------------------------- */}

                {/* Opens the Flag Activity modal so an admin can report suspicious activity */}
                <AdminButton
                    type="button"
                    variant="primary"
                    font="lato"
                    className="h-[60px] w-full max-w-[218px]"
                    onClick={() => setFlagOpen(true)}
                >
                    Flag Activity
                </AdminButton>
            </section>

            {/* ----------------------------------------------- Privacy Notice ----------------------------------------------- */}

            {/* Bottom notice reminding admins that prescription records are read-only */}
            <RestrictionNotice message="Admin cannot modify prescriptions" className="mt-10 768:mt-[60px]" />

            {/* ----------------------------------------------- Flag Modal ----------------------------------------------- */}

            {/* Popup for submitting a flag note; closes on cancel or confirm */}
            <FlagActivityModal
                open={flagOpen}
                onClose={() => setFlagOpen(false)}
                onConfirm={() => setFlagOpen(false)}
            />
        </div>
    );
};

// -------------------------------------------------------- Export ---------------------------------------------------- //
export default AdminPrescriptionDetails;