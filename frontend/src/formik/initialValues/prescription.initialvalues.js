// Diagnosis and Notes card (prescription workspace)
export const diagnosisInitialValues = {
    diagnosis: "",
    treatmentPlan: "",
    clinicalNotes: "",
};

// Add Medications form
export const medicationInitialValues = {
    name: "",
    dosage: "",
    frequency: "",
    duration: "",
    route: "Oral",
    instructions: "",
};

// Order Lab Test form
export const labOrderInitialValues = {
    test: "",
    labPartner: "",
    instructions: "",
    priority: "",
};

// Search + allergy filter above the patient list
export const patientPickerInitialValues = {
    search: "",
    allergyFilter: "all", // "all" | "allergies" | "none"
};
