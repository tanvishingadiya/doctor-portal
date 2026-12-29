import { useState } from "react";
import Modal, { MODAL_BUTTON_OUTLINE, MODAL_BUTTON_SOLID, ModalActions } from "../../modal/Modal";

const EndConsultationModal = ({ onClose, onConfirm }) => {
    const [ending, setEnding] = useState(false);
    const [error, setError] = useState("");

    const confirmEnd = async () => {
        setEnding(true);
        setError("");
        try {
            const completed = await onConfirm();
            if (completed === false) {
                setError("Could not end the consultation. Please try again.");
                setEnding(false);
            }
        } catch (actionError) {
            setError(actionError.message || "Could not end the consultation. Please try again.");
            setEnding(false);
        }
    };

    return (
        <Modal title="End consultation?" description="This will mark the appointment as completed and return you to the virtual lobby." onClose={() => { if (!ending) onClose(); }} showClose>
            {error && <p role="alert" className="m-0 font-lato text-sm text-red-600">{error}</p>}
            <ModalActions>
                <button type="button" disabled={ending} onClick={onClose} className={MODAL_BUTTON_OUTLINE}>Keep consultation open</button>
                <button type="button" disabled={ending} onClick={confirmEnd} className={`${MODAL_BUTTON_SOLID} bg-whero-red`}>{ending ? "Ending…" : "End consultation"}</button>
            </ModalActions>
        </Modal>
    );
};

export default EndConsultationModal;
