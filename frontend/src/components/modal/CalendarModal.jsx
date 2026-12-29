// Popup with a month calendar and one button. Used by "Reschedule" and by the
// "Custom date" option of the date filter. The parent builds it only while it is open.
// props: title, confirmLabel, value (date selected when it opens, ISO or ""),
//        today / min / max (ISO dates), onConfirm (called with the chosen ISO date), onClose
import { useState } from "react";
import Modal, { MODAL_BUTTON_SOLID } from "./Modal";
import CalendarPicker from "../doctor/appointments/CalendarPicker";

const CalendarModal = ({ title, confirmLabel, value = "", today, min, max, onConfirm, onClose, isSubmitting = false, error }) => {
  const [selected, setSelected] = useState(value);

  return (
    <Modal title={title} onClose={onClose} showClose className="max-w-[95%] 640:max-w-[75%] 768:max-w-[55%] 1024:max-w-[42%] 1280:max-w-[33%]">
      <CalendarPicker selected={selected} onSelect={setSelected} today={today} min={min} max={max} />
      {error && <p role="alert" className="m-0 text-sm text-red-600">{error}</p>}

      {/* nothing to confirm until a different date is chosen */}
      <button
        type="button"
        disabled={!selected || selected === value || isSubmitting}
        onClick={() => onConfirm(selected)}
        className={`${MODAL_BUTTON_SOLID} min-h-[50px] w-full rounded-[10px] bg-biloxi-blue`}
      >
        {confirmLabel}
      </button>
    </Modal>
  );
};

export default CalendarModal;
