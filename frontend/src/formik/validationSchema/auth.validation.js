import * as Yup from "yup";

export const authValidation = {}; // kept so older imports don't break

/* ---------------- Small reusable rules ---------------- */
const email = Yup.string()
  .trim()
  .email("Enter a valid email address")
  .required("Email is required");

const required = (label) => Yup.string().trim().required(`${label} is required`);

const phone = Yup.string()
  .matches(/^\+?[0-9\s-]+$/, "Enter a valid phone number")
  .test(
    "backend-phone-format",
    "Enter a phone number containing 10 to 15 digits",
    (value) => {
      if (!value) return true
      const digits = value.replace(/\D/g, '')
      return digits.length >= 10 && digits.length <= 15
    },
  )
  .required("Phone number is required");

// Patient phone: optional "+" and 1-3 digit country code, then exactly 10 digits
// e.g. 9876543210, 919876543210, +919876543210
const patientPhone = Yup.string()
  .trim()
  .matches(
    /^(\+?\d{1,3})?\d{10}$/,
    "Enter a 10-digit number, with an optional country code (e.g. +91)"
  )
  .required("Phone number is required");

const date = (label) =>
  Yup.string()
    .matches(/^\d{2}\/\d{2}\/\d{4}$/, "Use the format mm/dd/yyyy")
    .required(`${label} is required`);

const mustTick = (msg) => Yup.boolean().oneOf([true], msg);

/* ---------------- Admin ---------------- */
export const adminLoginSchema = Yup.object({
  email,
  password: Yup.string().required("Password is required"),
});

export const adminForgotPasswordSchema = Yup.object({ email });

export const adminVerificationSchema = Yup.object({
  otp: Yup.array().test(
    "otp-complete",
    "Please enter all 6 digits of the OTP",
    (digits) =>
      Array.isArray(digits) &&
      digits.length === 6 &&
      digits.every((digit) => /^\d$/.test(digit))
  ),
});

/* ---------------- Doctor sign in ---------------- */
export const doctorLoginSchema = Yup.object({
  email,
  password: Yup.string().required("Password is required"),
});

/* ---------------- Patient sign in (two tabs) ---------------- */
export const patientPasswordLoginSchema = Yup.object({
  email,
  password: Yup.string().required("Password is required"),
});
export const patientOtpLoginSchema = Yup.object({ email, phone: patientPhone });

/* ---------------- Patient register (step schemas) ---------------- */
export const patientRegisterSchema = Yup.object({
  firstName: required("First name"),
  lastName: required("Last name"),
  phone: patientPhone,
  email,
  password: Yup.string()
    .min(8, "Use at least 8 characters")
    .required("Password is required"),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref("password")], "Passwords do not match")
    .required("Confirm your password"),
  country: Yup.string().required("Please select a country"),
  state: required("State / Region"),
});

// OTP step - all six digits must be filled
export const patientVerificationSchema = Yup.object({
  otp: Yup.array().test(
    "otp-complete",
    "Please enter all 6 digits of the OTP",
    (digits) =>
      Array.isArray(digits) &&
      digits.length === 6 &&
      digits.every((digit) => /^\d$/.test(digit))
  ),
});

const patientEmergencyContact = Yup.string()
  .trim()
  .matches(
    /^(\+?\d{1,3})?\d{10}$/,
    "Enter a 10-digit number, with an optional country code (e.g. +91)"
  )
  .required("Emergency contact number is required");

export const patientPersonalInfoSchema = Yup.object({
  dob: Yup.string()
    .matches(/^\d{4}-\d{2}-\d{2}$/, "Please select a valid date")
    .test("not-in-future", "Date of birth cannot be in the future", (val) => {
      if (!val) return true;
      const selected = new Date(val);
      const today = new Date();
      today.setHours(23, 59, 59, 999);
      return selected <= today;
    })
    .required("Date of birth is required"),
  gender: Yup.string().required("Please select gender"),
  bloodGroup: Yup.string(),
  emergencyContact: patientEmergencyContact,
  emergencyName: Yup.string().trim(),
});

export const patientHealthInfoSchema = Yup.object({
  fullAddress: required("Full address"),
  zipcode: Yup.string()
    .trim()
    .matches(
      /^(?=.*\d)[A-Za-z0-9]{2,6}(?:[\s-][A-Za-z0-9]{2,4})?$/,
      "Enter a valid postal / zip code"
    )
    .required("Zipcode is required"),
  location: required("Location"),
  insuranceStatus: Yup.string()
    .oneOf(["insured", "uninsured", "yes", "no"])
    .required("Select insurance status"),
  serviceKey: Yup.string(),
});

export const patientConsentSchema = Yup.object({
  terms: mustTick("Please accept the Terms & Conditions"),
  privacy: mustTick("Please accept the Privacy Policy"),
  telemedicine: mustTick("Please consent to telemedicine services"),
});

/* ---------------- Patient register (older names, kept for existing imports) ---------------- */
export const patientAccountSchema = patientRegisterSchema;
export const patientPersonalSchema = Yup.object({
  dob: date("Date of birth"),
  gender: required("Gender"),
});
export const patientAddressSchema = Yup.object({
  address: required("Full address"),
  zipcode: required("Zipcode"),
  location: required("Location (State)"),
});
export const patientTermsSchema = patientConsentSchema;

/* ---------------- Doctor register ---------------- */
export const doctorAccountSchema = Yup.object({
  firstName: required("First name"),
  lastName: required("Last name"),
  phone,
  email,
  password: Yup.string()
    .min(8, "Use at least 8 characters")
    .required("Password is required"),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref("password")], "Passwords do not match")
    .required("Confirm your password"),
});

export const doctorProfessionalSchema = Yup.object({
  licenseNumber: required("Medical license number"),
  issuingAuthority: required("Issuing authority"),
  licenseCountry: required("Country of license"),
  licenseState: required("State of license"),
  licenseExpiry: date("License expiry date"),
});

export const doctorPracticeSchema = Yup.object({
  clinicName: Yup.string().trim(),
  country: required("Country of practice"),
  state: required("State of practice"),
  languages: required("Languages spoken"),
  consultationType: Yup.string()
    .oneOf(["video", "audio", "chat"], "Select a consultation type")
    .required("Consultation type is required"),
  consultationFee: Yup.number()
    .typeError("Enter a valid amount")
    .positive("Enter a valid amount")
    .required("Consultation fee is required"),
});

const doctorDocumentFile = (label, requiredFile = false) => {
  let schema = Yup.mixed()
    .nullable()
    .test(
      "file-size",
      `${label} must be 5 MB or smaller`,
      (file) => !file || file.size <= 5 * 1024 * 1024
    )
    .test(
      "file-extension",
      `${label} must be a PDF, PNG, JPG, or JPEG file`,
      (file) =>
        !file || /\.(pdf|png|jpe?g)$/i.test(file.name || "")
    );

  if (requiredFile) {
    schema = schema.required("Please upload your medical license document");
  }

  return schema;
};

export const doctorDocumentsSchema = Yup.object({
  medicalLicense: doctorDocumentFile("Medical license", true),
  qualification: doctorDocumentFile("Qualification certificate"),
  governmentId: doctorDocumentFile("Government ID"),
});


export const doctorConsentSchema = Yup.object({
  licensedProfessional: mustTick(
    "Please confirm that you are a licensed medical professional."
  ),
  informationAccurate: mustTick(
    "Please confirm that the information provided is accurate."
  ),
  terms: mustTick(
    "Please accept the Terms & Conditions."
  ),
  guidelines: mustTick(
    "Please accept the Telemedicine Practice Guidelines."
  ),
  privacy: mustTick(
    "Please accept the applicable data privacy regulations."
  ),
});

/* ---------------- Doctor Professional Details ---------------- */

export const doctorDetailsSchema = Yup.object({
  licenseNumber: required("Medical license number")
    .max(50, "Medical license number cannot exceed 50 characters."),
  issuingAuthority: required("Issuing authority"),
  country: required("Country of license"),
  state: required("State of license"),

  expiryDate1: Yup.string()
    .matches(
      /^\d{4}-\d{2}-\d{2}$/,
      "Use yyyy-mm-dd"
    )
    .required("License issue date is required"),

  expiryDate2: Yup.string()
    .matches(
      /^\d{4}-\d{2}-\d{2}$/,
      "Use yyyy-mm-dd"
    )
    .required("License start date is required"),

  expiryDate3: Yup.string()
    .matches(
      /^\d{4}-\d{2}-\d{2}$/,
      "Use yyyy-mm-dd"
    )
    .required("License expiry date is required"),
});


/* ---------------- Admin: Add Patient ---------------- */
// Reuses the patient register rules. The admin form has no password fields, so those two are left out
export const addPatientSchema = patientRegisterSchema
  .omit(["password", "confirmPassword"])
  .concat(patientPersonalInfoSchema)
  .concat(patientHealthInfoSchema);


export const supportLoginSchema = Yup.object({
  email: Yup.string().trim().email("Enter a valid email").required("Email is required"),
  password: Yup.string().required("Password is required"),
});

export const supportRegisterSchema = Yup.object({
  fullName: Yup.string().trim().min(2, "Name must be at least 2 characters").required("Full name is required"),
  email: Yup.string().trim().email("Enter a valid email").required("Email is required"),
  phone: Yup.string()
    .matches(/^[0-9]{10}$/, "Enter a valid 10 digit phone number")
    .required("Phone number is required"),
  password: Yup.string()
    .min(8, "Password must be at least 8 characters")
    .matches(/[A-Za-z]/, "Password must have a letter")
    .matches(/[0-9]/, "Password must have a number")
    .required("Password is required"),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref("password")], "Passwords do not match")
    .required("Confirm your password"),
});

export const supportForgotPasswordSchema = Yup.object({
  email: Yup.string().trim().email("Enter a valid email").required("Email is required"),
});
