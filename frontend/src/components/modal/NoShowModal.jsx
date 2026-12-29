// Confirmation popup for marking a waiting-room patient as a no-show.
// The parent builds it only while it is open.
// props: onClose, onConfirm
import alertIcon from "../../assets/icons/doctor/alert_circle_red.svg";
import Modal, { MODAL_BUTTON_OUTLINE, MODAL_BUTTON_SOLID, ModalActions } from "./Modal";

const NoShowModal = ({ onClose, onConfirm }) => (
  <Modal
    title="Mark Patient as No-show"
    description="This will mark the patient as not having attended the appointment. This action will be logged and the patient will be notified."
    onClose={onClose}
    showClose
  >
    {/* warning box */}
    <div role="alert" className="flex items-start gap-3 rounded-xl border border-spicy-pastel-pink-fbc6c6 bg-sefid-white p-4">
      <img src={alertIcon} alt="" aria-hidden="true" className="mt-0.5 h-6 w-6 shrink-0" />
      <p className="m-0 font-lato text-base leading-[22px] text-dark-rose">
        This action cannot be undone. The no-show will be recorded in the patient's history.
      </p>
    </div>

    <ModalActions>
      <button type="button" onClick={onClose} className={MODAL_BUTTON_OUTLINE}>
        Cancel
      </button>
      <button type="button" onClick={onConfirm} className={`${MODAL_BUTTON_SOLID} bg-whero-red`}>
        Confirm No-show
      </button>
    </ModalActions>
  </Modal>
);

export default NoShowModal;
