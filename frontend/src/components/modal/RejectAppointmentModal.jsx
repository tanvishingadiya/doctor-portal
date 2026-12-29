// Popup for rejecting an appointment request or cancelling a booked appointment:
// pick a reason and add optional notes. The parent builds it only while it is open.
// props: mode ("reject" | "cancel", default "reject"), onClose, onKeepAppointment (optional),
//        onConfirm (called with { reason, notes })
import { Field, Form, Formik } from "formik";
import Modal, { MODAL_BUTTON_OUTLINE, MODAL_BUTTON_SOLID, MODAL_LABEL, MODAL_TEXTAREA, ModalActions } from "./Modal";
/* Reject appointment modal */
// The choices shown as radio buttons
const reasons = ["Schedule conflict", "Outside specialty", "Requires in-person evaluation", "Other"];
/* Reject appointment modal */
// Wording of the two modes
const TEXT = {
  reject: {
    title: "Reject Appointment",
    description: "Please select a reason for rejecting this request. The patient will be notified.",
    legend: "Rejection Reason",
    placeholder: "Provide additional context for the rejection...",
    confirm: "Reject Appointment",
  },
  cancel: {
    title: "Cancel Appointment",
    description: "Please select a reason for cancellation. The patient will be notified.",
    legend: "Cancellation Reason",
    placeholder: "Provide additional context for the cancellation...",
    confirm: "Cancel Appointment",
  },
};

const initialValues = { reason: reasons[0], notes: "" };

const RejectAppointmentModal = ({ mode = "reject", onClose, onKeepAppointment = onClose, onConfirm, isSubmitting = false, error }) => {
  const text = TEXT[mode];

  return (
    <Modal title={text.title} description={text.description} onClose={onClose}>
      <Formik initialValues={initialValues} enableReinitialize onSubmit={(values) => onConfirm(values)}>
        <Form noValidate className="flex flex-col gap-5 640:gap-6">
          {/* fieldset groups the radio buttons, legend is the group's title */}
          <fieldset className="m-0 flex flex-col gap-3 border-0 p-0">
            <legend className={`mb-4 p-0 ${MODAL_LABEL}`}>{text.legend}</legend>

            {reasons.map((reason, index) => (
              <label
                key={reason}
                htmlFor={`appointment-reason-${index}`}
                className="flex cursor-pointer items-center gap-[18px] font-lato text-base leading-[19px] text-black"
              >
                <Field
                  id={`appointment-reason-${index}`}
                  name="reason"
                  type="radio"
                  value={reason}
                  className="h-[22px] w-[22px] shrink-0 cursor-pointer accent-biloxi-blue"
                />
                {reason}
              </label>
            ))}
          </fieldset>

          {/* optional notes: label and box are linked by htmlFor / id */}
          <div className="flex flex-col gap-2">
            <label htmlFor="appointment-reason-notes" className={MODAL_LABEL}>
              Additional Notes (Optional)
            </label>
            <Field
              id="appointment-reason-notes"
              name="notes"
              as="textarea"
              rows={3}
              placeholder={text.placeholder}
              className={MODAL_TEXTAREA}
            />
          </div>

          {error && <p role="alert" className="text-sm text-red-600">{error}</p>}

          <ModalActions>
            <button type="button" onClick={onKeepAppointment} className={MODAL_BUTTON_OUTLINE}>
              Keep Appointment
            </button>
            <button type="submit" disabled={isSubmitting} className={`${MODAL_BUTTON_SOLID} bg-glowing-brake-disc disabled:cursor-not-allowed disabled:opacity-60`}>
              {isSubmitting ? "Saving…" : text.confirm}
            </button>
          </ModalActions>
        </Form>
      </Formik>
    </Modal>
  );
};

export default RejectAppointmentModal;
