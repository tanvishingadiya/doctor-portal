import * as Yup from "yup";
/* Appointment form validation */
// "Request Info" popup: the doctor must write something to the patient
export const requestInfoSchema = Yup.object({
    message: Yup.string().trim().required("Please write a message for the patient"),
});
