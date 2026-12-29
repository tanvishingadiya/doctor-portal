/* Appointment request imports */
/* Appointment request modal */
// Import the close icon used in the popup.
import closeIcon from "../../assets/icons/admin/close.svg";

/* Appointment request modal */

// Show the confirmation popup when the dialog prop has a value.
const AppointmentRequestModal = (props) => {
  // If no dialog is open, do not display the popup.
  if (!props.dialog) {
    return null;
  }

  /* Handler functions */

  // Close the popup when the user clicks outside the white box.
  const handleBackdropMouseDown = (event) => {
    if (event.target === event.currentTarget) {
      props.onClose();
    }
  };

  /* Popup layout */

  return (
    // Dark background covering the screen.
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/40 p-4"
      onMouseDown={handleBackdropMouseDown}
    >
      {/* Main white confirmation box. */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="request-dialog-title"
        className="my-auto w-[94%] overflow-hidden rounded-[12px] bg-white p-5 shadow-2xl 640:w-[80%] 640:p-10 1024:w-[60%] 1536:w-[42%]"
      >
        {/* Popup title and close button. */}
        <div className="flex items-start justify-between gap-4">
          <h3
            id="request-dialog-title"
            className="font-poppins text-xl font-medium leading-normal text-black"
          >
            Accept Appointment?
          </h3>

          <button
            type="button"
            onClick={props.onClose}
            aria-label="Close confirmation"
            className="-mr-1 -mt-1 flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full"
          >
            <img src={closeIcon} alt="" className="h-6 w-6" />
          </button>
        </div>

        {/* Ask the doctor to confirm the appointment. */}
        <p className="mt-[18px] font-lato text-[18px] font-medium leading-[24px] text-(--color-textGrey)">
          Are you sure you want to accept this appointment request?
          <br className="hidden 640:block" /> The patient will be notified and the appointment will be confirmed.
        </p>
        {props.error && <p role="alert" className="mt-3 text-sm text-red-600">{props.error}</p>}

        {/* Cancel and Accept buttons. */}
        <div className="mt-8 flex flex-col-reverse justify-end gap-3 640:mt-[42px] 640:flex-row 640:gap-[18px]">
          <button
            type="button"
            onClick={props.onClose}
            className="min-h-[50px] cursor-pointer rounded-[10px] border border-(--color-blueberry-whip) bg-white px-5 py-[10px] font-poppins text-xl font-medium text-(--color-charcoal-gray) hover:bg-gray-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={props.onAccept}
            disabled={props.isSubmitting}
            className="min-h-[50px] cursor-pointer rounded-[10px] bg-(--color-liberty-green) px-5 py-[10px] font-poppins text-xl font-medium text-white hover:bg-st-patricks-green"
          >
            {props.isSubmitting ? "Accepting…" : "Accept Appointment"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AppointmentRequestModal;
