
import * as Yup from "yup";

const appointmentBookingSchema = Yup.object({
  // Visit option
  visitFor: Yup.string()
    .oneOf(["myself", "dependent"], "Please select a visit option")
    .required("Please select who the visit is for"),

  // Dependent validation
  selectedDependent: Yup.string().when("visitFor", {
    is: "dependent",
    then: (schema) =>
      schema.required("Please select a dependent"),
    otherwise: (schema) => schema.notRequired(),
  }),

  // Symptoms
  symptoms: Yup.string()
    .trim()
    .required("Please describe your symptoms")
    .max(1000, "Symptoms cannot exceed 1000 characters"),

  // Phone number
  phoneNumber: Yup.string()
    .required("Phone number is required")
    .matches(
      /^[+]?[0-9\s()-]{10,15}$/,
      "Please enter a valid phone number"
    ),

  // Email
  email: Yup.string()
    .email("Please enter a valid email address")
    .required("Email is required"),

  // Guest email is optional
  guestEmail: Yup.string()
    .email("Please enter a valid guest email")
    .notRequired(),
});

export default appointmentBookingSchema;
