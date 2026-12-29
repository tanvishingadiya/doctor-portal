import ReasonModal from "../common/ReasonModal";

const SuspendAccountModal = ({ open, onClose, onConfirm }) => {
    return (
        <ReasonModal
            open={open}
            onClose={onClose}
            onConfirm={onConfirm}
            title="Suspend Account"
            description="Are you sure you want to suspend this patient account due to policy violation?"
            placeholder="Enter reason for suspension"
            confirmLabel="Confirm Suspension"
            confirmVariant="danger"
        />
    );
}

export default SuspendAccountModal
