
// -------------------------------------------------------- All Imports ----------------------------------------------------//
import { useState } from "react";
import { useParams } from "react-router-dom";
import Breadcrumb from "../../../components/admin/common/Breadcrumb";
import Button from "../../../components/common/Button";
import DocumentCard, { idProofDocuments } from "../../../components/admin/providers/DocumentCard";
import ConfirmModal from "../../../components/modal/admin/ConfirmModal";
import DocumentPreviewModal from "../../../components/modal/admin/DocumentPreviewModal";
import RejectProviderModal, { rejectProviderAction } from "../../../components/modal/admin/RejectProviderModal";
import { providers, providerQualifications, verificationDocuments } from "../../../data/admin/ProvidersData";
import doctorAvatar from "../../../assets/images/doctor/doctor_avatar.png";

// Provider Details page: header buttons for each verification status
const providerStatusActions = {
    Pending: [
        { label: "Approve", modal: "approve", style: "border-pressing-my-luck bg-lightish-green" },
        rejectProviderAction,
    ],
    Approved: [
        { label: "Suspend Account", modal: "suspend", style: "border-abbey-pink bg-strawberry-blonde" },
    ],
    Suspended: [
        { label: "Reactivate Account", modal: "reactivate", style: "border-pressing-my-luck bg-lightish-green" },
    ],
};

const AdminProviderDetails = () => {
    // -------------------------------------------------------- All Data ----------------------------------------------------//

    // The id comes from the url: /admin/providers/:id
    const { id } = useParams();

    // The url id is text, so both ids are compared as text
    const provider = providers?.find((item) => String(item?.id) === String(id));

    // -------------------------------------------------------- All States ----------------------------------------------------//

    // The verification status decides which buttons show at the top right
    const [status, setStatus] = useState(provider?.verification);

    // Which popup is open: null (none), "approve", "reject", "suspend", "reactivate", "view" or "verify"
    const [activeModal, setActiveModal] = useState(null);

    // -------------------------------------------------------- Handler Functions : popups ----------------------------------------------------//

    const handleClose = () => setActiveModal(null);

    // Frontend only: the backend is not connected yet, so this only changes the status on the page
    const handleConfirm = (newStatus) => {
        setStatus(newStatus);
        handleClose();
    };

    const handleRejectSubmit = () => {
        setStatus("Rejected");
        handleClose();
    };

    const handleDocumentApprove = () => handleClose();

    // -------------------------------------------------------- Handler Functions : save ----------------------------------------------------//

    // Frontend only: the backend is not connected yet, so there is nothing to save
    const handleSave = () => { };

    return (
        <div className="flex w-full flex-col gap-4 768:gap-6">
            {/* ----------------------------------------------- Breadcrumb ----------------------------------------------- */}

            <Breadcrumb items={[{ label: "Providers", to: "/admin/providers" }, { label: "Provider Details" }]} />

            {/* ----------------------------------------------- Details Card ----------------------------------------------- */}

            <div className="flex w-full flex-col gap-5 rounded-2xl bg-himalayan-white p-4 768:px-[4%] 768:py-8">
                {/* ----------------------------------------------- Profile Header ----------------------------------------------- */}

                <div className="flex w-full flex-col gap-4 768:flex-row 768:items-center 768:justify-between">
                    <div className="flex w-full items-center gap-4 768:w-1/2 1024:gap-[7.5%]">
                        <img
                            src={provider?.photo ?? doctorAvatar}
                            alt={provider?.name}
                            className="aspect-square w-24 shrink-0 rounded-full object-cover 1024:w-[15%]"
                        />
                        <div className="flex w-full flex-col gap-2">
                            <p className="font-lato text-xl text-black 1024:text-2xl">{provider?.name}</p>
                            <p className="font-lato text-base text-armoury 1024:text-lg">{provider?.specialty}</p>
                        </div>
                    </div>

                    <div className="flex w-full flex-wrap items-center gap-3 768:w-auto 768:gap-5">
                        {providerStatusActions?.[status]?.map((action) => (
                            <button
                                key={action?.label}
                                type="button"
                                onClick={() => setActiveModal(action?.modal)}
                                className={`whitespace-nowrap rounded-[15px] border px-5 py-2.25 font-poppins text-base text-black transition-opacity hover:opacity-80 1024:text-xl ${action?.style}`}
                            >
                                {action?.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* ----------------------------------------------- Provider Details ----------------------------------------------- */}

                <section className="flex w-full flex-col gap-4">
                    <div className="w-full border-t border-armoury" />
                    <h2 className="font-poppins text-lg font-medium text-black 1024:text-xl">Provider Details</h2>
                    <div className="w-full border-t border-armoury" />

                    <dl className="grid w-full grid-cols-[auto_1fr] items-center gap-x-2 gap-y-0.75 pt-2 1024:gap-x-2.25">
                        <dt className="font-poppins text-base text-black 1024:text-lg">Country/State :</dt>
                        <dd className="break-words font-poppins text-lg font-medium text-black 1024:text-xl">{provider?.country}</dd>

                        <dt className="font-poppins text-base text-black 1024:text-lg">Active Status :</dt>
                        <dd className="break-words font-poppins text-lg font-medium text-black 1024:text-xl">{provider?.activeStatus}</dd>

                        <dt className="font-poppins text-base text-black 1024:text-lg">Last Active :</dt>
                        <dd className="break-words font-poppins text-lg font-medium text-black 1024:text-xl">{provider?.lastActive}</dd>
                    </dl>
                </section>

                {/* ----------------------------------------------- Verification Panel ----------------------------------------------- */}

                <section className="flex w-full flex-col gap-4">
                    <div className="w-full border-t border-armoury" />
                    <h2 className="font-poppins text-lg font-medium text-black 1024:text-xl">Verification Panel</h2>
                    <div className="w-full border-t border-armoury" />

                    <div className="flex w-full flex-col gap-4 pt-2">
                        {verificationDocuments?.map((document) => (
                            <DocumentCard
                                key={document?.id}
                                name={document?.name}
                                uploadedOn={document?.uploadedOn}
                                expiryDate={document?.expiryDate}
                                onView={() => setActiveModal("view")}
                                onVerify={() => setActiveModal("verify")}
                            />
                        ))}
                    </div>
                </section>

                {/* ----------------------------------------------- Qualifications ----------------------------------------------- */}

                <section className="flex w-full flex-col gap-4">
                    <div className="w-full border-t border-armoury" />
                    <h2 className="font-poppins text-lg font-medium text-black 1024:text-xl">Qualifications</h2>
                    <div className="w-full border-t border-armoury" />

                    <ul className="flex w-full flex-col gap-0.75 pt-2">
                        {providerQualifications?.map((qualification) => (
                            <li key={qualification} className="font-poppins text-lg font-medium text-black 1024:text-xl">
                                {qualification}
                            </li>
                        ))}
                    </ul>
                </section>

                {/* ----------------------------------------------- ID Proof ----------------------------------------------- */}

                <section className="flex w-full flex-col gap-4">
                    <div className="w-full border-t border-armoury" />
                    <h2 className="font-poppins text-lg font-medium text-black 1024:text-xl">ID Proof</h2>
                    <div className="w-full border-t border-armoury" />

                    <div className="flex w-full flex-col gap-4 pt-2">
                        {idProofDocuments?.map((document) => (
                            <DocumentCard
                                key={document?.id}
                                name={document?.name}
                                uploadedOn={document?.uploadedOn}
                                onView={() => setActiveModal("view")}
                                onVerify={() => setActiveModal("verify")}
                            />
                        ))}
                    </div>
                </section>

                {/* ----------------------------------------------- Save Button ----------------------------------------------- */}

                <div className="flex w-full justify-center pt-4">
                    <Button
                        type="button"
                        variant="primary"
                        size="unstyled"
                        shine
                        onClick={handleSave}
                        className="w-full whitespace-nowrap py-3.75 font-lato text-xl font-normal! 768:w-1/4 1920:w-[15.1%]"
                    >
                        Save Changes
                    </Button>
                </div>
            </div>

            {/* ----------------------------------------------- Popups ----------------------------------------------- */}

            {["approve", "suspend", "reactivate"].includes(activeModal) && (
                <ConfirmModal
                    action={activeModal}
                    name={provider?.name}
                    onCancel={handleClose}
                    onConfirm={handleConfirm}
                />
            )}

            {activeModal === "reject" && (
                <RejectProviderModal
                    onClose={handleClose}
                    onSubmit={handleRejectSubmit}
                />
            )}

            {activeModal === "view" && (
                <DocumentPreviewModal
                    title="View Documents"
                    onClose={handleClose}
                />
            )}

            {activeModal === "verify" && (
                <DocumentPreviewModal
                    title="Verify Documents"
                    showActions
                    onClose={handleClose}
                    onApprove={handleDocumentApprove}
                    onReject={() => setActiveModal("reject")}
                />
            )}
        </div>
    );
};

export default AdminProviderDetails;
