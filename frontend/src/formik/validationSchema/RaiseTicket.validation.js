import * as Yup from "yup";

// Validate the frontend ticket fields before showing the confirmation state.
export const raiseTicketValidationSchema = Yup.object({
  category: Yup.string().required("Please select a category."),
  subject: Yup.string()
    .trim()
    .required("Please enter a subject.")
    .max(120, "Subject cannot exceed 120 characters."),
  description: Yup.string()
    .trim()
    .required("Please describe your issue.")
    .max(1000, "Description cannot exceed 1000 characters."),
  contactMethod: Yup.string().required("Please select a contact method."),
});
