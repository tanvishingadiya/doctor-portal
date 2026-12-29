import doctorAvatar from "../../assets/images/doctor/patient_shakshi_soni.png";

// ---- Provider rows: active = active now, photo = avatar, activeStatus = text of the Active Status column ----
export const providers = [
    { id: 1, name: "Dr Riya Mehta", photo: doctorAvatar, active: true, specialty: "Cardiologist", license: "Expiring in 3 days", verification: "Approved", country: "Gujarat, India", activeStatus: "Inactive", lastActive: "10:20 am" },
    { id: 2, name: "Dr Riya Mehta", photo: doctorAvatar, active: false, specialty: "Dermatologist", license: "Valid", verification: "Pending", country: "Gujarat, India", activeStatus: "Inactive", lastActive: "Inactive" },
    { id: 3, name: "Dr Riya Mehta", photo: doctorAvatar, active: true, specialty: "Cardiologist", license: "Expiring in 3 days", verification: "Approved", country: "Gujarat, India", activeStatus: "Inactive", lastActive: "10:20 am" },
    { id: 4, name: "Dr Riya Mehta", photo: doctorAvatar, active: true, specialty: "Cardiologist", license: "Valid", verification: "Approved", country: "Gujarat, India", activeStatus: "Active", lastActive: "Now" },
    { id: 5, name: "Dr Riya Mehta", photo: doctorAvatar, active: false, specialty: "Dermatologist", license: "Valid", verification: "Pending", country: "Gujarat, India", activeStatus: "Inactive", lastActive: "Inactive" },
    { id: 6, name: "Dr Riya Mehta", photo: doctorAvatar, active: true, specialty: "Cardiologist", license: "Valid", verification: "Approved", country: "Gujarat, India", activeStatus: "Active", lastActive: "Now" },
    { id: 7, name: "Dr Riya Mehta", photo: doctorAvatar, active: true, specialty: "Cardiologist", license: "Valid", verification: "Approved", country: "Gujarat, India", activeStatus: "Active", lastActive: "Now" },
    { id: 8, name: "Dr Riya Mehta", photo: doctorAvatar, active: true, specialty: "Cardiologist", license: "Valid", verification: "Approved", country: "Gujarat, India", activeStatus: "Active", lastActive: "Now" },
];

// ---- Provider Details page: qualifications ---- //
export const providerQualifications = ["MBBS-AIIMS, Delhi", "MD Dermatology-KEM Hospital"];

// ---- Provider Details page: Verification Panel documents ---- //
export const verificationDocuments = [
    { id: 1, name: "Medical License.pdf", uploadedOn: "22 Apr 2024", expiryDate: "24 March 2026" },
];

// ---- Provider Details page: ID Proof documents ---- //
export const idProofDocuments = [
    { id: 1, name: "Adhaar_Card.pdf", uploadedOn: "22 Apr 2024" },
];

