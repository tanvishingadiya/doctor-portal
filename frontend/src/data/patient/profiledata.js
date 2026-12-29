import photo from "../../assets/icons/patient/profile_blank.svg";

export const profilePhoto = photo;

export const initialProfile = {
  // Personal Information
  firstName: "Aarav",
  lastName: "Shah",
  phone: "98765 43210",
  email: "aarav.shah@example.com",
  country: "India",
  state: "Gujarat",

  // Professional Details
  dob: "1995-08-14",
  gender: "Male",
  bloodGroup: "O+",
  emergencyNumber: "98765 01234",
  emergencyName: "Meera Shah",

  // Address & Health Information
  address: "12, Shreeji Residency, Alkapuri",
  zipcode: "390007",
  location: "Vadodara, Gujarat",
  insuranceStatus: "yes",
  serviceKey: "",
};

/* 3. Fields of each card (one object = one input on the page)
      type: text | email | tel | date | select | radio | textarea */
export const personalFields = [
  { name: "firstName", label: "First Name", type: "text", placeholder: "Enter first name", required: true },
  { name: "lastName", label: "Last Name", type: "text", placeholder: "Enter last name", required: true },
  { name: "phone", label: "Phone Number", type: "tel", placeholder: "Enter phone number", required: true },
  { name: "email", label: "Email Address", type: "email", placeholder: "Enter email", required: true },
  { name: "country", label: "Country", type: "select", placeholder: "Select country", options: countryOptions, required: true },
  { name: "state", label: "State / Region", type: "text", placeholder: "Enter state", required: true },
];

export const professionalFields = [
  { name: "dob", label: "Date of Birth", type: "date", placeholder: "mm/dd/yyyy", required: true },
  { name: "gender", label: "Gender", type: "select", placeholder: "Select gender", options: genderOptions, required: true },
  { name: "bloodGroup", label: "Blood Group", type: "select", placeholder: "Select blood group", options: bloodGroupOptions },
  { name: "emergencyNumber", label: "Emergency Contact Number", type: "tel", placeholder: "Enter emergency contact", required: true },
  { name: "emergencyName", label: "Emergency Contact Name", type: "text", placeholder: "Enter contact person name" },
];

export const addressFields = [
  { name: "address", label: "Full Address", type: "text", placeholder: "Enter full address", required: true },
  { name: "zipcode", label: "Zipcode", type: "text", placeholder: "Enter zipcode", required: true },
  { name: "location", label: "Location (State)", type: "text", placeholder: "Enter location", required: true },
  { name: "insuranceStatus", label: "Health Insurance Status", type: "radio", options: insuranceOptions, required: true },
  { name: "serviceKey", label: "Service Key", type: "textarea", placeholder: "Enter service key if you have one" },
];

/* 4. The three cards shown on the page */
export const profileSections = [
  { id: "personal", title: "Personal Information", showAvatar: true, fields: personalFields },
  { id: "professional", title: "Professional Details", fields: professionalFields },
  { id: "address", title: "Address & Health Information", showSaveButton: true, fields: addressFields },
];