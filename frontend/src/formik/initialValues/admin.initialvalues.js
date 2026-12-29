// -------------------------------------------------------- Add Provider ----------------------------------------------------//

// Starting values of the Add Provider form
// The three document fields are null until the admin uploads a file
export const addProviderInitialValues = {
    // Account Information
    firstName: "",
    lastName: "",
    phone: "",
    email: "",

    // Professional Details
    licenseNumber: "",
    issuingAuthority: "",
    licenseCountry: "",
    licenseState: "",
    licenseIssueDate: "",
    licenseStartDate: "",
    licenseExpiryDate: "",

    // Practice Information
    clinicName: "",
    practiceCountry: "",
    practiceState: "",
    languagesSpoken: "",
    consultationFee: "",
    consultationType: "video",

    // Documents
    medicalLicenseDocument: null,
    qualificationCertificates: null,
    governmentId: null,
};

// Reject Provider popup
export const rejectProviderInitialValues = {
    reason: "",
};

// -------------------------------------------------------- Notifications ----------------------------------------------------//

// Starting values of the New Notification form (All Users is selected at the start, as in Figma)
export const notificationInitialValues = {
    title: "",
    audience: "all",
    message: "",
};

export const adminNotificationInitialValues = {
    title: '',
    audience: 'all',
    message: '',
};