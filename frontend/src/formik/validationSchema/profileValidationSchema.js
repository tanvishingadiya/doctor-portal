import * as Yup from "yup";

const profileValidationSchema = Yup.object({
  firstName: Yup.string().required("First name is required"),

  lastName: Yup.string().required("Last name is required"),

  phoneNumber: Yup.string()
    .matches(/^\+?[0-9]{10,15}$/, "Enter a valid phone number (10–15 digits)")
    .required("Phone number is required"),

  emailAddress: Yup.string()
    .email("Enter a valid email address")
    .required("Email address is required"),

  country: Yup.string().required("Country is required"),

  state: Yup.string()
    .trim()
        .required("State / Region is required"),
  
  dateOfBirth: Yup.date()
    .typeError("Date of birth is required")
    .max(new Date(), "Date of birth cannot be in the future")
    .required("Date of birth is required"),

  gender: Yup.string().required("Gender is required"),

  bloodGroup: Yup.string(),

  emergencyContactNumber: Yup.string()
    .matches(/^[0-9]{10}$/, "Emergency contact number must be 10 digits")
    .required("Emergency contact number is required"),

  emergencyContactName: Yup.string(),

  fullAddress: Yup.string().required("Full address is required"),

  zipcode: Yup.string()
    .matches(/^[A-Za-z0-9\s-]{4,10}$/, "Enter a valid zipcode")
    .required("Zipcode is required"),

  locationState: Yup.string().required("Location (State) is required"),

  healthInsuranceStatus: Yup.string().required(
    "Health insurance status is required",
  ),

  validUntil: Yup.string().when("healthInsuranceStatus", {
    is: "haveInsurance",
    then: (schema) => schema.test(
      "valid-until-after-from",
      "Valid Until cannot be earlier than Valid From",
      function (value) {
        const { validFrom } = this.parent;
        return !value || !validFrom || value >= validFrom;
      },
    ),
  }),

  serviceKey: Yup.string(),
});

export default profileValidationSchema;
