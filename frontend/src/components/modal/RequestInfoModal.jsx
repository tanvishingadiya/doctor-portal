// Popup for asking the patient for more details about an appointment request.
// The parent builds it only while it is open.
// props: onClose, onSend (called with { message })
import { ErrorMessage, Field, Form, Formik } from "formik";
import Modal, { MODAL_BUTTON_OUTLINE, MODAL_BUTTON_SOLID, MODAL_ERROR, MODAL_LABEL, MODAL_TEXTAREA, ModalActions } from "./Modal";
import { requestInfoInitialValues } from "../../formik/initialValues/appointment.initialvalues";
import { requestInfoSchema } from "../../formik/validationSchema/appointment.validation";

const RequestInfoModal = ({ onClose, onSend }) => (
  <Modal
    title="Request Additional Information"
    description="Send a secure message to the patient requesting more details about their appointment. The appointment will remain pending until they respond."
    onClose={onClose}
  >
    <Formik
      initialValues={requestInfoInitialValues}
      validationSchema={requestInfoSchema}
      enableReinitialize
      onSubmit={(values) => onSend({ message: values.message.trim() })}
    >
      <Form noValidate className="flex flex-col gap-5 640:gap-6">
        <div className="flex flex-col gap-2">
          <label htmlFor="request-info-message" className={MODAL_LABEL}>
            Message to Patient
          </label>
          <Field
            id="request-info-message"
            name="message"
            as="textarea"
            rows={4}
            placeholder="Please provide more information about..."
            className={MODAL_TEXTAREA}
          />
          <ErrorMessage name="message" component="p" className={MODAL_ERROR} />
        </div>

        <ModalActions>
          <button type="button" onClick={onClose} className={MODAL_BUTTON_OUTLINE}>
            Cancel
          </button>
          <button type="submit" className={`${MODAL_BUTTON_SOLID} bg-azul`}>
            Send Request
          </button>
        </ModalActions>
      </Form>
    </Formik>
  </Modal>
);

export default RequestInfoModal;
