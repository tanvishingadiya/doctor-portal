// Mock data for Doctor > Patients (list + overview).
// Replace with API data later.

export const patientsData = [
    { id: "PAT-10234", name: "Aman Joshi", age: 35, gender: "Male", state: "Texas", conditions: ["Hypertension"], allergies: ["Penicillin"] },
    { id: "PAT-10235", name: "Aman Joshi", age: 35, gender: "Male", state: "California", conditions: ["Asthma", "+2"], allergies: ["Dust"] },
    { id: "PAT-10236", name: "Aman Joshi", age: 35, gender: "Male", state: "New York", conditions: ["Diabetes Type 2"], allergies: ["None"] },
    { id: "PAT-10237", name: "Aman Joshi", age: 35, gender: "Male", state: "Florida", conditions: ["Thyroid Disorder"], allergies: ["Sulfa Drugs"] },
    { id: "PAT-10238", name: "Aman Joshi", age: 35, gender: "Male", state: "Washington", conditions: ["Heart Disease"], allergies: ["Aspirin", "+1"] },
    { id: "PAT-10239", name: "Aman Joshi", age: 35, gender: "Male", state: "New York", conditions: ["Arthritis"], allergies: ["Latex"] },
    { id: "PAT-10240", name: "Aman Joshi", age: 35, gender: "Male", state: "Texas", conditions: ["Migraine"], allergies: ["Pollen"] },
    { id: "PAT-10241", name: "Sophie Patel", age: 45, gender: "Female", state: "Texas", conditions: ["Fever and cough"], allergies: ["Penicillin"] },
];

// Patient History card (Overview header).
export const patientHistory = [
    ["10:00 AM", "Consultation completed"],
    ["10:30 AM", "Prescription added"],
    ["Yesterday", "Message sent"],
    ["2 days ago", "Note added"],
];

// Dummy records for the Overview tab.
export const overviewData = {
    contact: {
        phone: "+1 (512) 834-2291",
        email: "amanjoshi6@gmail.com",
        address: "123 Maple Street, Austin, TX 78701",
        insuranceProvider: "BlueCross BlueShield",
    },

    vaccines: [
        ["COVID-19 Booster", "March 12, 2024"],
        ["Seasonal Flu Vaccine", "October 15, 2023"],
        ["Hepatitis B", "July 08, 2022"],
    ],

    emergencyContact: [
        ["Contact Name", "Sarah Patel"],
        ["Relationship", "Spouse"],
        ["Phone Number", "+1 (512) 987-6543"],
    ],

    insurance: [
        { label: "Provider", value: "Blue Cross Blue Shield" },
        { label: "Policy ID", value: "INS-45873921" },
        { label: "Plan Type", value: "Premium Health Plan" },
        { label: "Coverage", badge: "Active" },
        { label: "Valid Till", value: "31 Dec 2026" },
    ],

    medications: [
        { name: "Metformin", dose: "500 mg", frequency: "Once daily", status: "Active" },
        { name: "Lisinopril", dose: "10 mg", frequency: "Once daily", status: "Active" },
        { name: "Albuterol Inhaler", dose: "2 puffs", frequency: "As needed", status: "Active" },
    ],

    chronicConditions: [
        { name: "Type 2 Diabetes", badge: "Controlled" },
        { name: "Hypertension", badge: "Moderate", note: "Under medication" },
        { name: "Hypothyroidism", badge: "Stable" },
    ],

    medicalConditions: [
        { name: "Asthma", badge: "Chronic" },
        { name: "Hypertension", note: "Under Treatment" },
        { name: "Seasonal Allergies", badge: "Mild" },
    ],

    allergies: [
        { name: "Penicillin", badge: "Severe" },
        { name: "Dust", badge: "Mild" },
        { name: "Pollen", badge: "Moderate" },
    ],

    recentVisit: [
        ["Last Visit Date", "15 Apr 2024"],
        ["Doctor", "Dr. Meera Shah"],
        ["Reason", "Routine Checkup"],
        ["Summary", "Stable condition, no major concerns"],
    ],
};

// Dummy appointment records.
// Status: Completed, Cancelled, In Progress or No-show.
export const patientAppointments = [
    { id: 1, dateTime: "20 Apr 2024, 10:00 AM", provider: "Dr. Meera Shah", type: "Video call", status: "Completed" },
    { id: 2, dateTime: "05 Apr 2024, 2:00 PM", provider: "Dr. James Carter", type: "Video call", status: "Completed" },
    { id: 3, dateTime: "18 Mar 2024, 11:30 AM", provider: "Dr. Ananya Patel", type: "Video call", status: "Cancelled" },
    { id: 4, dateTime: "02 Mar 2024, 9:45 AM", provider: "Dr. Ananya Patel", type: "Video call", status: "In Progress" },
    { id: 5, dateTime: "15 Feb 2024, 4:15 PM", provider: "Dr. Ananya Patel", type: "Video call", status: "No-show" },
    { id: 6, dateTime: "20 Apr 2024, 10:00 AM", provider: "Dr. Ananya Patel", type: "Video call", status: "Cancelled" },
    { id: 7, dateTime: "18 Mar 2024, 11:30 AM", provider: "Dr. Ananya Patel", type: "Video call", status: "No-show" },
];

// Dummy prescription records.
export const patientPrescriptions = [
    { id: 1, date: "20 Apr 2024", provider: "Dr. Meera Shah", medication: "Atorvastatin 20mg", status: "Completed", refill: "2 Refills Left" },
    { id: 2, date: "20 Apr 2024", provider: "Dr. James Carter", medication: "Atorvastatin 20mg", status: "Completed", refill: "1 Refill Left" },
    { id: 3, date: "20 Apr 2024", provider: "Dr. Ananya Patel", medication: "Atorvastatin 20mg", status: "Cancelled", refill: "No Refills" },
    { id: 4, date: "20 Apr 2024", provider: "Dr. Ananya Patel", medication: "Atorvastatin 20mg", status: "Active", refill: "No Refills" },
    { id: 5, date: "20 Apr 2024", provider: "Dr. Ananya Patel", medication: "Atorvastatin 20mg", status: "Completed", refill: "No Refills" },
    { id: 6, date: "20 Apr 2024", provider: "Dr. Ananya Patel", medication: "Atorvastatin 20mg", status: "Cancelled", refill: "No Refills" },
    { id: 7, date: "20 Apr 2024", provider: "Dr. Ananya Patel", medication: "Atorvastatin 20mg", status: "Completed", refill: "Not Applicable" },
];

// Dummy medical report records.
// Type: Lab, Imaging or Other.
// Status: Normal or Review Required.
export const patientReports = [
    { id: 1, name: "Blood Test Results.pdf", type: "Lab", status: "Normal", uploadedOn: "22 Apr 2024", provider: "Dr. Meera Shah" },
    { id: 2, name: "Chest X-Ray.jpg", type: "Imaging", status: "Review Required", uploadedOn: "22 Apr 2024", provider: "Dr. Meera Shah" },
    { id: 3, name: "EKG Report.pdf", type: "Lab", status: "Normal", uploadedOn: "22 Apr 2024", provider: "Dr. Meera Shah" },
    { id: 4, name: "MRI Brain Scan.png", type: "Imaging", status: "Review Required", uploadedOn: "22 Apr 2024", provider: "Dr. Meera Shah" },
    { id: 5, name: "Doctor\u2019s Notes.pdf", type: "Other", status: "Normal", uploadedOn: "22 Apr 2024", provider: "Dr. Meera Shah" },
    { id: 6, name: "Prescription.pdf", type: "Other", status: "Normal", uploadedOn: "22 Apr 2024", provider: "Dr. Meera Shah" },
];

// Dummy contact information.
// Each row contains a label and its corresponding value.
export const patientContactInfo = {
    contact: [
        ["Phone Number", "+1 (214) 555-7890"],
        ["Email Address", "amanjoshi6@gmail.com"],
        ["Address", "245 Lakeview Drive, Apt 302 Dallas, TX 75201"],
    ],

    emergency: [
        ["Name", "Preeti Joshi"],
        ["Relation", "Wife"],
        ["Phone Number", "+1 (214) 555-7890"],
    ],

    pharmacy: [
        ["Pharmacy Name", "CVS Pharmacy"],
        ["Location", "123 Main Street, Dallas, TX"],
        ["Phone", "+1 (214) 555-7890"],
    ],
};

// Default patient and appointment details for the Add Note page.
export const addNoteDummyDetails = {
    name: "Aman Joshi",
    id: "PAT-10234",
    date: "20 Apr 2024",
    time: "10:00 AM",
    doctor: "Dr. Meera Shah",
};