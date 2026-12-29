// -------------------------------------------------------- All imports ----------------------------------------------------//
import * as Yup from "yup";

// -------------------------------------------------------- Constants ----------------------------------------------------//

// Biggest file the admin can upload: 5MB
const MAX_FILE_SIZE = 5 * 1024 * 1024;

// -------------------------------------------------------- Helper Rules ----------------------------------------------------//

// Rules for an uploaded file: a PDF or an image, 5MB or smaller
// If a message is given the file is required, otherwise the upload is optional
const fileRules = (requiredMessage) => {
    const rules = Yup.mixed()
        .test("fileType", "Upload a PDF or an image", (file) => !file || file.type === "application/pdf" || file.type.startsWith("image/"))
        .test("fileSize", "File must be 5MB or smaller", (file) => !file || file.size <= MAX_FILE_SIZE);

    return requiredMessage ? rules.required(requiredMessage) : rules;
};

// Rules for a required date: an empty box shows the "required" message instead of "invalid date"
const dateRules = (requiredMessage) =>
    Yup.date()
        .transform((value, originalValue) => (originalValue === "" ? undefined : value))
        .typeError("Enter a valid date")
        .required(requiredMessage);

// -------------------------------------------------------- Add Provider ----------------------------------------------------//

export const addProviderSchema = Yup.object({
    // Account Information
    firstName: Yup.string().trim().required("First name is required"),
    lastName: Yup.string().trim().required("Last name is required"),
    phone: Yup.string()
        .matches(/^\+?\d{10,13}$/, "Enter a valid phone number")
        .required("Phone number is required"),
    email: Yup.string().email("Enter a valid email").required("Email is required"),

    // Professional Details
    licenseNumber: Yup.string().trim().required("License number is required"),
    issuingAuthority: Yup.string().trim().required("Issuing authority is required"),
    licenseCountry: Yup.string().required("Select a country"),
    licenseState: Yup.string().required("Select or enter a state"),
    licenseIssueDate: dateRules("Issue date is required"),
    licenseStartDate: dateRules("Start date is required"),
    licenseExpiryDate: dateRules("Expiry date is required"),

    // Practice Information (clinic name is optional)
    clinicName: Yup.string().trim(),
    practiceCountry: Yup.string().required("Select a country"),
    practiceState: Yup.string().required("Select or enter a state"),
    languagesSpoken: Yup.string().trim().required("Enter at least one language"),
    consultationFee: Yup.number()
        .typeError("Enter a valid amount")
        .positive("Fee must be greater than 0")
        .required("Consultation fee is required"),
    consultationType: Yup.string().required("Select a consultation type"),

    // Documents (government ID is optional)
    medicalLicenseDocument: fileRules("Upload the medical license document"),
    qualificationCertificates: fileRules("Upload the qualification certificates"),
    governmentId: fileRules(),
});

// Reject Provider popup: the message is required
export const rejectProviderSchema = Yup.object({
    reason: Yup.string().trim().required("Please enter the reason for the rejection"),
});

// -------------------------------------------------------- Notifications ----------------------------------------------------//

export const notificationSchema = Yup.object({
    title: Yup.string().trim().required("Title is required"),
    audience: Yup.string().required("Select a target audience"),
    message: Yup.string().trim().required("Message is required"),
});


export const adminNotificationValidationSchema = Yup.object().shape({
    title: Yup.string()
        .trim()
        .required('Notification title is required'),
    audience: Yup.string()
        .required('Please select a target audience'),
    message: Yup.string()
        .trim()
        .required('Message is required')
});

// ---- Add Admin User popup ----
export const addAdminUserSchema = Yup.object({
    fullName: Yup.string().trim().required("Full name is required"),
    email: Yup.string().trim().email("Enter a valid email address").required("Email address is required"),
    role: Yup.string().required("Select a role"),
    note: Yup.string(),
});