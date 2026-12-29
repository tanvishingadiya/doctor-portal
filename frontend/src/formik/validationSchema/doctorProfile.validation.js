//---------------------Imports----------------//
import * as Yup from "yup";

//---------------------Doctor Profile Validation----------------//
export const doctorProfileValidationSchema = Yup.object({
  firstName: Yup.string()
    .trim()
    .required("First name is required.")
    .min(2, "First name must contain at least 2 characters.")
    .max(50, "First name cannot exceed 50 characters."),

  lastName: Yup.string()
    .trim()
    .required("Last name is required.")
    .min(2, "Last name must contain at least 2 characters.")
    .max(50, "Last name cannot exceed 50 characters."),

  email: Yup.string()
    .trim()
    .email("Enter a valid email address.")
    .required("Email address is required."),

  mobile: Yup.string()
    .required("Mobile number is required.")
    .test(
      "registration-phone-format",
      "Enter a phone number containing 10 to 15 digits.",
      (value) => {
        const digits = (value ?? "").replace(/\D/g, "");
        return /^[0-9]{10,15}$/.test(digits);
      }
    ),

  address: Yup.string()
    .trim()
    .required("Address is required.")
    .min(5, "Address must contain at least 5 characters.")
    .max(250, "Address cannot exceed 250 characters."),

  country: Yup.string()
    .trim()
    .required("Country of practice is required."),

  state: Yup.string()
    .trim()
    .required("State of practice is required."),
});
