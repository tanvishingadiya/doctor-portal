
// -------------------------------------------------------- All imports ----------------------------------------------------//
import Modal from "./Modal";
import successIcon from "../../../assets/icons/admin/success_icon.svg";
import warningIcon from "../../../assets/icons/admin/warning_icon.svg";

// ---- Provider confirmation popup data ----//
const providerConfirmModals = {
    approve: {
        tone: "success",
        title: "Approve Account",
        verb: "approve",
        confirmLabel: "Approve",
        confirmStyle: "bg-biloxi-blue",
        newStatus: "Approved",
    },
    suspend: {
        tone: "warning",
        title: "Suspend Account",
        verb: "suspend",
        confirmLabel: "Suspend",
        confirmStyle: "bg-whero-red",
        newStatus: "Suspended",
    },
    reactivate: {
        tone: "success",
        title: "Reactivate Account",
        verb: "reactivate",
        confirmLabel: "Reactivate",
        confirmStyle: "bg-biloxi-blue",
        newStatus: "Approved",
    },
};

// The icon for each tone
const toneIcons = { success: successIcon, warning: warningIcon };

const ConfirmModal = ({ action, name, message, onCancel, onConfirm }) => {
    const config = providerConfirmModals?.[action];

    if (!config) return null;

    return (
        <Modal
            onClose={onCancel}
            className="px-4 py-8 768:w-[70%] 768:px-12 768:py-12 1024:w-[33%] 1024:px-15.5 1024:py-16 1920:w-[30.2%]"
        >
            <div className="flex w-full flex-col items-center gap-3 text-center">

                {/* ----------------------------------------------- Icon, title and text ----------------------------------------------- */}

                <img
                    src={config?.icon ?? toneIcons?.[config?.tone]}
                    alt=""
                    aria-hidden="true"
                    className="aspect-square size-24 object-contain 1024:size-auto 1024:w-[29%]"
                />

                <h2 className="font-lato text-2xl font-bold text-black 1024:text-[32px] 1024:leading-[38px]">
                    {config?.title}
                </h2>

                <p className="font-lato text-base italic text-cool-gray 1024:text-[18px] 1024:leading-[22px]">
                    {message ?? `Are you sure? You want to ${config?.verb} ${name}’s Account?`}
                </p>

                {/* ----------------------------------------------- Buttons ----------------------------------------------- */}

                <div className="flex w-full flex-wrap items-center justify-center gap-5">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="rounded-[15px] border border-glossy-grey bg-lilac-murmur px-5 py-2.25 font-poppins text-base text-black transition-opacity hover:opacity-80 1024:text-[20px] 1024:leading-[30px]"
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        onClick={() => onConfirm(config?.newStatus)}
                        className={`rounded-[15px] border border-transparent px-5 py-2.25 font-poppins text-base font-medium text-white transition-opacity hover:opacity-80 1024:text-[20px] 1024:leading-[30px] ${config?.confirmStyle}`}
                    >
                        {config?.confirmLabel}
                    </button>
                </div>
            </div>
        </Modal>
    );
};

export default ConfirmModal;
