import patientAvatar from "../../assets/images/doctor/patient_avatar.png";
/* Patients (mock - same people as the Patients page)                   */
export const prescriptionPatients = [
    { id: "PAT-10234", name: "Aman Joshi", age: 35, state: "Texas", conditions: ["Hypertension"], allergies: ["Penicillin"], avatar: patientAvatar },
    { id: "PAT-10235", name: "Aman Joshi", age: 35, state: "California", conditions: ["Asthma", "+2"], allergies: ["Dust"], avatar: patientAvatar },
    { id: "PAT-10236", name: "Aman Joshi", age: 35, state: "New York", conditions: ["Diabetes Type 2"], allergies: ["None"], avatar: patientAvatar },
    { id: "PAT-10237", name: "Aman Joshi", age: 35, state: "Florida", conditions: ["Thyroid Disorder"], allergies: ["Sulfa Drugs"], avatar: patientAvatar },
    { id: "PAT-10238", name: "Aman Joshi", age: 35, state: "Washington", conditions: ["Heart Disease"], allergies: ["Aspirin", "+1"], avatar: patientAvatar },
    { id: "PAT-10239", name: "Aman Joshi", age: 35, state: "New York", conditions: ["Arthritis"], allergies: ["Latex"], avatar: patientAvatar },
    { id: "PAT-10240", name: "Aman Joshi", age: 35, state: "Texas", conditions: ["Migraine"], allergies: ["Pollen"], avatar: patientAvatar },
];

/* Medications                                                          */
export const initialMedications = {
    "PAT-10234": [
        { id: "med-1", name: "Atorvastatin 20 mg", dosage: "20mg", frequency: "Once Daily", duration: "20 Days", route: "Oral", instructions: "Take after Lunch" },
        { id: "med-2", name: "Lisinopril 10 mg", dosage: "10mg", frequency: "Twice Daily", duration: "30 Days", route: "Oral", instructions: "Take after Lunch" },
        { id: "med-3", name: "Paracetamol 500 mg", dosage: "500mg", frequency: "Thrice Daily", duration: "5 Days", route: "Oral", instructions: "Take after Lunch" },
        { id: "med-4", name: "Atorvastatin 20 mg", dosage: "20mg", frequency: "Once Daily", duration: "20 Days", route: "Oral", instructions: "Take after Lunch" },
        { id: "med-5", name: "Vitamin B12", dosage: "1000 IU", frequency: "Once Daily", duration: "8 Weeks", route: "Oral", instructions: "Take after Lunch" },
        { id: "med-6", name: "Atorvastatin 20 mg", dosage: "20mg", frequency: "Once Daily", duration: "20 Days", route: "Oral", instructions: "Take after Lunch" },
        { id: "med-7", name: "Amoxicillin 250 mg", dosage: "250mg", frequency: "Twice Daily", duration: "7 Days", route: "Oral", instructions: "Take after Lunch" },
    ],
};

/* Safety alerts (mock - the backend decides which alerts a patient has) */
export const safetyAlertsData = {
    "PAT-10234": [
        { id: "allergy-Penicillin", type: "allergy", name: "Penicillin Allergy", message: "Patient has a documented allergy of penicillin" },
        { id: "interaction-Atorvastatin-Lisinopril", type: "interaction", name: "Atorvastatin & Lisinopril", message: "Potential Interaction Detected. Review Carefully" },
        { id: "duplicate-atorvastatin", type: "duplicate", name: "Duplicate Medication", message: "Atorvastatin: a similar medication is already prescribed" },
    ],
    "PAT-10235": [
        { id: "allergy-Dust", type: "allergy", name: "Dust Allergy", message: "Patient has a documented allergy of dust" },
    ],
    "PAT-10237": [
        { id: "allergy-Sulfa Drugs", type: "allergy", name: "Sulfa Drugs Allergy", message: "Patient has a documented allergy of sulfa drugs" },
    ],
    "PAT-10238": [
        { id: "allergy-Aspirin", type: "allergy", name: "Aspirin Allergy", message: "Patient has a documented allergy of aspirin" },
    ],
    "PAT-10239": [
        { id: "allergy-Latex", type: "allergy", name: "Latex Allergy", message: "Patient has a documented allergy of latex" },
    ],
    "PAT-10240": [
        { id: "allergy-Pollen", type: "allergy", name: "Pollen Allergy", message: "Patient has a documented allergy of pollen" },
    ],
};

/* Lab tests                                                            */
// Tracking timeline of a delivered order (mock - the lab / backend sends the steps and their dates)
const deliveredTrackingSteps = [
    { label: "Ordered", caption: "March 15, 2026", isDone: true },
    { label: "Sample Scheduled", caption: "March 16, 2026", isDone: true },
    { label: "Sample Collected", caption: "March 16, 2026", isDone: true },
    { label: "Processing", caption: "March 17, 2026", isDone: true },
    { label: "Report Ready", caption: "March 18, 2026", isDone: true },
    { label: "Delivered", caption: "March 18, 2026", isDone: true },
];

const deliveredOrder = (id, fileName, test, category, result, icon) => ({
    id,
    fileName,
    test,
    category,
    result,
    icon,
    labPartner: "Apollo Diagnostics",
    priority: "Routine",
    instructions: "Measure the cbc along with the count of all the lymphocytes and leukocytes",
    orderDate: "March 15, 2026",
    uploadedOn: "22 Apr 2024",
    provider: "Dr. Meera Shah",
    trackingSteps: deliveredTrackingSteps,
    reportReady: true,
});

export const initialLabOrders = {
    "PAT-10234": [
        deliveredOrder("1234", "Blood Test Results.pdf", "Blood Report", "Lab", "Normal", "pdf"),
        deliveredOrder("1235", "Chest X-Ray.jpg", "Chest X-Ray", "Imaging", "Review Required", "image"),
        deliveredOrder("1236", "EKG Report.pdf", "EKG", "Lab", "Normal", "pdf"),
        deliveredOrder("1237", "MRI Brain Scan.png", "MRI Brain Scan", "Imaging", "Review Required", "image"),
        deliveredOrder("1238", "Prescription.pdf", "Prescription Review", "Other", "Normal", "folder"),
    ],
};

// Lookups by patient / order (mock data until the API is connected)
export const getPrescriptionPatient = (patientId) =>
    prescriptionPatients.find((patient) => patient.id === patientId) ?? null;

export const getSafetyAlerts = (patientId) => safetyAlertsData[patientId] ?? [];

export const getMedications = (patientId) => initialMedications[patientId] ?? [];

export const getLabOrders = (patientId) => initialLabOrders[patientId] ?? [];

export const getLabOrder = (patientId, orderId) => getLabOrders(patientId).find((order) => order.id === orderId) ?? null;
