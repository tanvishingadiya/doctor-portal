// -------------------------------------------------------- All imports ----------------------------------------------------//
import * as Yup from "yup";

// -------------------------------------------------------- Validation Rules -----------------------------------------------//
// Rules for each field
export const profileValidationSchema = Yup.object({
  firstName: Yup.string().trim().required("First name is required"),
  lastName: Yup.string().trim().required("Last name is required"),
  email: Yup.string().trim().email("Enter a valid email").required("Email is required"),
  contactNumber: Yup.string()
    .matches(/^[0-9]{10}$/, "Enter a valid 10 digit number")
    .required("Contact number is required"),
  gender: Yup.string().required("Gender is required"),
  city: Yup.string().trim().required("City is required"),
  state: Yup.string().trim().required("State is required"),
  country: Yup.string().trim().required("Country is required"),
});