import { useState } from "react";
import Modal from "./Modal";
import AdminButton from "./AdminButton";
import IconButton from "./IconButton";
import closeIcon from "../../../assets/icons/admin/close.svg";

// Title + question + reason box + Cancel / confirm. Used for Suspend and Flag.
const ReasonModal = ({
    open,
    onClose,
    onConfirm,
    title,
    description,
    placeholder,
    confirmLabel,
    confirmVariant = "primary",
    italicDescription = false,
}) => {
    const [reason, setReason] = useState("");

    const close = () => {
        setReason("");
        onClose();
    };

    return (
        <Modal open={open} onClose={close} label={title} className="max-w-[792px]">
            <div className="flex flex-col gap-8 p-6 sm:p-10 md:gap-[42px]">
                <div className="flex flex-col gap-6 md:gap-9">
                    <div className="flex flex-col gap-3 md:gap-[18px]">
                        <div className="flex items-start justify-between gap-4">
                            <h2 className="font-lato text-[24px] font-medium text-black sm:text-[32px]">{title}</h2>
                            <IconButton icon={closeIcon} label="Close" size={24} onClick={close} className="mt-1.5" />
                        </div>
                        <p
                            className={`font-lato text-dim-grey ${
                                italicDescription ? "text-[16px] italic sm:text-[18px]" : "text-[16px] font-medium sm:text-[20px]"
                            }`}
                        >
                            {description}
                        </p>
                    </div>

                    <textarea
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        placeholder={placeholder}
                        className="h-[120px] w-full resize-none rounded-[12px] border border-overcast-concrete px-5 py-2.5 font-lato text-[18px] text-black outline-none placeholder:text-overcast-concrete focus:border-biloxi-blue sm:px-[26px] sm:text-[22px]"
                    />
                </div>

                <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end sm:gap-[18px]">
                    <AdminButton variant="outline" radius="md" onClick={close}>
                        Cancel
                    </AdminButton>
                    <AdminButton
                        variant={confirmVariant}
                        radius="md"
                        onClick={() => {
                            onConfirm?.(reason);
                            close();
                        }}
                    >
                        {confirmLabel}
                    </AdminButton>
                </div>
            </div>
        </Modal>
    );
};

export default ReasonModal;
