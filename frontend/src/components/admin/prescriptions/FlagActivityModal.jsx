// -------------------------------------------------------- All Imports ---------------------------------------------------- //
import ReasonModal from "../common/ReasonModal";

// -------------------------------------------------------- Component ---------------------------------------------------- //

// Confirmation modal shown when flagging a prescription for review
const FlagActivityModal = ({ open, onClose, onConfirm }) => {
    return (
        // Uses the shared ReasonModal with flag-specific title, prompt, and submit button
        <ReasonModal
            open={open}
            onClose={onClose}
            onConfirm={onConfirm}
            title="Flag Activity"
            description="Flag this prescription for further review?"
            placeholder="Describe the suspicious activity"
            confirmLabel="Submit Flag"
            confirmVariant="primary"
            italicDescription
        />
    );
};

export default FlagActivityModal;