// --------------------------------------------------------- All Imports --------------------------------------------------------- //
import Modal from "../common/Modal";
import successIcon from "../../../assets/icons/admin/success_icon.svg";

// --------------------------------------------------------- Settings Confirmation Modal --------------------------------------------------------- //
const SettingsModal = ({ isOpen, onCancel, onConfirm }) => (
    <Modal
        open={isOpen}
        onClose={onCancel}
        label="Confirm settings changes"
        className="max-w-[726px] rounded-[16px] px-6 py-10 768:px-14 768:py-12"
    >
        <div className="flex flex-col items-center gap-3 text-center">
            {/* Confirmation illustration and prompt. */}
            <img src={successIcon} alt="" aria-hidden="true" className="h-[144px] w-[150px]" />
            <h2 className="font-lato text-[32px] font-bold leading-[38px] text-black">
                Save Changes
            </h2>
            <p className="font-lato text-[18px] italic leading-[22px] text-cool-gray">
                Are you sure you want to apply these settings?
            </p>
            {/* Let the admin cancel the confirmation or close it by confirming. */}
            <div className="mt-1 flex flex-wrap items-center justify-center gap-5">
                <button
                    type="button"
                    onClick={onCancel}
                    className="rounded-[15px] border border-blueberry-whip bg-lilac-murmur px-6 py-3 font-poppins text-[20px] text-black transition-opacity hover:opacity-80"
                >
                    Cancel
                </button>
                <button
                    type="button"
                    onClick={onConfirm}
                    className="rounded-[15px] bg-biloxi-blue px-6 py-3 font-poppins text-[20px] text-white transition-opacity hover:opacity-80"
                >
                    Confirm
                </button>
            </div>
        </div>
    </Modal>
);

export default SettingsModal;
