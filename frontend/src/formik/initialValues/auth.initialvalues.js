  // Initial values = the starting value of every field in a form.
  // Formik reads them once when the form loads, and every key must match the input's name.

  /* ---------------- Admin ---------------- */
  export const adminLoginInitialValues = {
    email: "",
    password: "",
  };

  export const adminForgotPasswordInitialValues = {
    email: "",
  };

  // OTP is an array because each of the six boxes holds one digit
  export const adminVerificationInitialValues = {
    otp: ["", "", "", "", "", ""],
  };

  /* ---------------- Doctor sign in ---------------- */
  export const doctorSignInInitialValues = {
    email: "",
    password: "",
  };

  /* ---------------- Patient sign in (Password and OTP tabs) ---------------- */
  export const patientSignInInitialValues = {
    email: "",
    password: "",
    phone: "",
  };

  /* ---------------- Patient register ---------------- */
  // Step 1 - Account & Identity
  export const patientRegisterInitialValues = {
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
    password: "",
    confirmPassword: "",
    country: "",
    state: "",
  };

  // OTP step - six boxes, one digit each
  export const patientVerificationInitialValues = {
    otp: ["", "", "", "", "", ""],
  };

  // Step 2 - Personal Information
  export const patientPersonalInfoInitialValues = {
    dob: "",
    gender: "",
    bloodGroup: "",
    emergencyContact: "",
    emergencyName: "",
  };

  // Step 3 - Address & Health Information
  export const patientHealthInfoInitialValues = {
    fullAddress: "",
    zipcode: "",
    location: "",
    insuranceStatus: "insured",
    serviceKey: "",
  };

  // Step 4 - Terms & Consent
  export const patientConsentInitialValues = {
    terms: false,
    privacy: false,
    telemedicine: false,
  };
  /* ---------------- Doctor register ---------------- */
  export const doctorAccountInitialValues = {
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
    password: "",
    confirmPassword: "",
  };
  /* ---------------- Doctor Professional Details ---------------- */

  export const doctorDetailsInitialValues = {
    licenseNumber: "",
    issuingAuthority: "",
    country: "",
    state: "",
    expiryDate1: "",
    expiryDate2: "",
    expiryDate3: "",
  };

  export const doctorPracticeInitialValues = {
    clinicName: "",
    country: "",
    state: "",
    languages: "",
    consultationType: "video",
    consultationFee: "",
  };

  export const doctorDocumentsInitialValues = {
    medicalLicense: null,
    qualification: null,
    governmentId: null,
  };


  /* ---------------- Admin: Add Patient ---------------- */
// Same fields as the patient register steps, without the password fields
export const addPatientInitialValues = {
  ...patientRegisterInitialValues,
  ...patientPersonalInfoInitialValues,
  ...patientHealthInfoInitialValues,
  insuranceStatus: "", // nothing preselected, so the admin has to choose
};


export const supportLoginInitialValues = {
  email: "",
  password: "",
};

export const supportRegisterInitialValues = {
  fullName: "",
  email: "",
  phone: "",
  password: "",
  confirmPassword: "",
};

export const supportForgotPasswordInitialValues = {
  email: "",
};