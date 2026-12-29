// -------------------------------------------------------- All imports ----------------------------------------------------//
import saveIcon from "../../assets/icons/support/save_icon.svg";

// Popup that asks the user to confirm before saving
const ConfirmModal = ({ isOpen, onConfirm, onCancel }) => {
  // Show nothing when popup is closed
  if (!isOpen) return null;

  return (
    // Dark background
    <div className="fixed inset-0 z-1000 flex items-center justify-center bg-black/30 p-4">
      {/* White card */}
      <div className="flex w-full max-w-145 flex-col items-center justify-center rounded-2xl bg-white px-6 py-[clamp(24px,6vw,40px)]">
        {/* ----------------------------------------------- Icon, Title & Message ----------------------------------------------- */}
        <img src={saveIcon} alt="success" className="h-[clamp(64px,18vw,120px)] w-[clamp(64px,18vw,120px)]" />

        <h2 className="font-lato mt-3 text-center text-[clamp(22px,6vw,32px)] font-bold text-black">
          Save Changes
        </h2>

        <p className="font-lato mt-1 text-center text-[clamp(14px,3.5vw,18px)] text-cool-gray italic">
          Are you sure you want to apply these settings?
        </p>

        {/* Cancel first, then Confirm */}
        <div className="mt-3 flex items-center gap-5">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-blueberry-whip bg-lilac-murmur px-6 py-2 text-[clamp(16px,4vw,20px)] text-black"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirm}
            className="rounded-xl bg-biloxi-blue px-6 py-2 text-[clamp(16px,4vw,20px)] text-white hover:bg-primaryBlueHover"
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;