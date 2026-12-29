// -------------------------------------------------------- Patients list : table data ----------------------------------------------------//

// One object per table row. Replace with an API response later.
export const patients = [
    { id: 1, name: "Aarti Patel", registered: "12 Feb 2026", status: "Active", visits: 3, lastActivity: "2 hours ago" },
    { id: 2, name: "Aarti Patel", registered: "12 Feb 2026", status: "Active", visits: 3, lastActivity: "2 hours ago" },
    { id: 3, name: "Aarav Patni", registered: "13 Feb 2026", status: "Suspended", visits: 3, lastActivity: "13 Feb 2026" },
    { id: 4, name: "Diya Ailani", registered: "12 Feb 2026", status: "Active", visits: 3, lastActivity: "2 hours ago" },
    { id: 5, name: "Meena Mistry", registered: "13 Feb 2026", status: "Suspended", visits: 3, lastActivity: "13 Feb 2026" },
    { id: 6, name: "Bhoomi Puti", registered: "12 Feb 2026", status: "Active", visits: 3, lastActivity: "2 hours ago" },
    { id: 7, name: "Jay Patel", registered: "13 Feb 2026", status: "Suspended", visits: 3, lastActivity: "13 Feb 2026" },
];

export const getPatientDetails = (id) => {
    const p = patients.find((x) => String(x.id) === String(id)) || patients[0];
    return {
        ...p,
        lastActive: p.lastActivity === "2 hours ago" ? "2 Hours Ago" : p.lastActivity,
        visits: 5,
    };
};

// -------------------------------------------------------- Add Patient : form data ----------------------------------------------------//

// Account & Identity Information: first name, last name, phone, email
// (country and state come from CountryStateFields)
export const patientAccountFields = [
    { name: "firstName", label: "First Name", placeholder: "Enter first name", type: "text", maxLength: 50 },
    { name: "lastName", label: "Last Name", placeholder: "Enter last name", type: "text", maxLength: 50 },
    { name: "phone", label: "Phone Number", placeholder: "Enter phone number", type: "tel", maxLength: 15 },
    { name: "email", label: "Email Address", placeholder: "Enter Email", type: "email", maxLength: 100 },
];

// Personal Information: the two dropdowns
// showChevron: false leaves the space on the right, change it to true when you want the chevron icon
export const patientSelectFields = [
    {
        name: "gender",
        label: "Gender",
        placeholder: "Select gender",
        showChevron: true,
        options: [
            { value: "male", label: "Male" },
            { value: "female", label: "Female" },
            { value: "other", label: "Other" },
        ],
    },
    {
        name: "bloodGroup",
        label: "Blood Group",
        placeholder: "Select blood group",
        showChevron: true,
        options: [
            { value: "A+", label: "A+" },
            { value: "A-", label: "A-" },
            { value: "B+", label: "B+" },
            { value: "B-", label: "B-" },
            { value: "AB+", label: "AB+" },
            { value: "AB-", label: "AB-" },
            { value: "O+", label: "O+" },
            { value: "O-", label: "O-" },
        ],
    },
];

// Address & Health Information: full address, zipcode, location
export const patientAddressFields = [
    { name: "fullAddress", label: "Full Address", placeholder: "Enter full address", type: "text", maxLength: 200 },
    { name: "zipcode", label: "Zipcode", placeholder: "Enter zipcode", type: "text", maxLength: 10 },
    { name: "location", label: "Location (State)", placeholder: "Enter location", type: "text", maxLength: 100 },
];

// Health insurance radio options
export const insuranceOptions = [
    { value: "insured", label: "I have insurance" },
    { value: "uninsured", label: "No insurance" },
];