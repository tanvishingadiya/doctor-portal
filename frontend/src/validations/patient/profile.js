import * as Yup from "yup";

// Digits with optional +, spaces, dashes, brackets (7-15 digits overall)
const phoneRule = Yup.string()
  .trim()
  .matches(/^[+()\-\s\d]+$/, "Enter a valid phone number")
  .test("digit-count", "Enter a valid phone number", (value) => {
    const digits = (value || "").replace(/\D/g, "");
    return digits.length >= 7 && digits.length <= 15;
  });

// Fields marked with * in the Figma design are required.
const profileSchema = Yup.object({
  // Personal Information
  firstName: Yup.string().trim().required("First name is required"),
  lastName: Yup.string().trim().required("Last name is required"),
  phone: phoneRule.required("Phone number is required"),
  email: Yup.string()
    .trim()
    .email("Enter a valid email address")
    .required("Email address is required"),
  country: Yup.string().required("Please select a country"),
  state: Yup.string().trim().required("State / region is required"),

  // Professional Details
  dob: Yup.date()
    .typeError("Enter a valid date")
    .max(new Date(), "Date of birth cannot be in the future")
    .required("Date of birth is required"),
  gender: Yup.string().required("Please select a gender"),
  bloodGroup: Yup.string(),
  emergencyNumber: phoneRule.required("Emergency contact number is required"),
  emergencyName: Yup.string().trim(),

  // Address & Health Information
  address: Yup.string().trim().required("Full address is required"),
  zipcode: Yup.string()
    .trim()
    .matches(/^[A-Za-z0-9\s-]{4,10}$/, "Enter a valid zipcode")
    .required("Zipcode is required"),
  location: Yup.string().trim().required("Location (state) is required"),
  insuranceStatus: Yup.string()
    .oneOf(["yes", "no"])
    .required("Please select insurance status"),
  serviceKey: Yup.string().trim(),
});

export default profileSchema;