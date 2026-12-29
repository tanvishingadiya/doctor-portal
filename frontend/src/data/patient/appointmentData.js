/* Shared appointment data */

const doctor = {
  doctorName: "Dr. Aman Joshi",
  consultationType: "Video call",
};

/* Main Appointment Array */

export const appointmentData = [
  {
    id: "requests",
    appointments: [
      { id: 6, ...doctor, time: "9:00 AM", status: "Pending Review" },
      { id: 7, ...doctor, time: "9:00 AM", status: "Needs Info", action: "Reply Now" },
      { id: 8, ...doctor, time: "9:00 AM", status: "Rejected", action: "Book Another Doctor" },
      { id: 9, ...doctor, time: "9:00 AM", status: "Confirmed" },
      { id: 10, ...doctor, time: "9:00 AM", status: "Rejected", action: "Book Another Doctor" },
      { id: 11, ...doctor, time: "9:00 AM", status: "Needs Info", action: "Reply Now" },
      { id: 12, ...doctor, time: "9:00 AM", status: "Pending Review" },
    ],
    summary: {
      totalRequests: 7,
      pending: 4,
      rejected: 2,
      confirmed: 1,
      nextAppointment: {
        date: "Tomorrow, 10:00 AM",
        doctorName: "Dr. Neha Sharma",
        specialty: "Cardiologist",
      },
    },
  },

  {
    id: "upcoming",
    appointments: ["9:00 AM", "9:30 AM", "10:00 AM", "10:30 AM", "11:00 AM"].map(
      (time, i) => ({
        id: i + 13,
        ...doctor,
        time,
        status: "Confirmed",
      })
    ),
    summary: {
      today: 2,
      thisWeek: 5,
      nextAppointment: {
        date: "Tomorrow, 10:00 AM",
        doctorName: "Dr. Neha Sharma",
        specialty: "Cardiologist",
      },
    },
  },

  {
    id: "past",
    appointments: [
      {
        id: 1,
        doctorName: "Dr. Aman Joshi",
        consultationType: "Video call",
        time: "9:00 AM",
        status: "Completed",
      },
      ...["9:00 AM", "9:00 AM", "9:00 PM", "9:00 PM"].map((time, i) => ({
        id: i + 2,
        ...doctor,
        time,
        status: "Completed",
      })),
    ],
    summary: {
      totalVisits: 24,
      thisMonth: 6,
      lastVisit: {
        date: "Yesterday, 10:00 AM",
        doctorName: "Dr. Neha Sharma",
        specialty: "Cardiologist",
      },
    },
  },
];

const requestData = appointmentData.find(({ id }) => id === "requests");
const upcomingData = appointmentData.find(({ id }) => id === "upcoming");
const pastData = appointmentData.find(({ id }) => id === "past");

export const requestAppointments = requestData.appointments;
export const requestSummary = requestData.summary;
export const upcomingAppointments = upcomingData.appointments;
export const upcomingSummary = upcomingData.summary;
export const pastAppointments = pastData.appointments;
export const pastSummary = pastData.summary;

/* Get Appointment By ID */

export const getAppointmentById = (id) => {
  for (const group of appointmentData) {
    const found = group.appointments.find(
      (item) => String(item.id) === String(id)
    );

    if (found) {
      // Preserve the source list so the details page can return to the right tab.
      return { ...found, list: group.id };
    }
  }

  return null;
};

/* Tabs */

export const listTabs = [
  { id: "requests", label: "Requests" },
  { id: "upcoming", label: "Upcoming" },
  { id: "past", label: "Past" },
];

export const detailsTabs = [
  { id: "summary", label: "Summary" },
  { id: "prescription", label: "Prescription" },
  { id: "lab-orders", label: "Lab Orders" },
  { id: "attachments", label: "Attachments" },
  { id: "invoice", label: "Invoice" },
  { id: "messages", label: "Messages" },
];

/* Details: Summary tab */

export const visitInfo = [
  { label: "Doctor Name", value: "Dr. Aman Joshi" },
  { label: "Speciality", value: "General Physician" },
  { label: "Reason for Visit", value: "Fever, headache for 2 days" },
];

export const visitSummary = [
  "Take rest",
  "Drink fluids",
  "Avoid cold food",
];

export const careInstructions = [
  "Take rest",
  "Drink fluids",
  "Avoid cold food",
];

/* Details: Prescription tab */

export const prescriptionInfo = {
  doctorName: "Dr. Priya Sharma",
  specialty: "General Physician",
  date: "12 Mar 2026",
  status: "Generated",
};

export const medications = [
  {
    id: 1,
    name: "Paracetamol",
    dosage: "500 mg",
    frequency: "Twice a day",
    duration: "5 days",
    timing: "After food",
    instruction: "Take after meals with water",
  },
  {
    id: 2,
    name: "Paracetamol",
    dosage: "500 mg",
    frequency: "Twice a day",
    duration: "5 days",
    timing: "After food",
    instruction: "Take after meals with water",
  },
];

/* Details: Lab Orders tab */

const labBase = {
  test: "Complete Blood Count (CBC)",
  orderedBy: "Dr. Mehta",
  date: "12 Mar 2026",
  labPartner: "Thyrocare",
};

export const labOrders = [
  { id: 1, ...labBase, status: "Report Ready" },
  { id: 2, ...labBase, status: "Ordered" },
  { id: 3, ...labBase, status: "Scheduled" },
  { id: 4, ...labBase, status: "Cancelled" },
];

/* Details: Attachments tab */

export const attachments = [
  { id: 1, name: "Blood Test Results.pdf", kind: "pdf", tag: "PDF", uploadedOn: "22 Apr 2024", provider: "Dr. Meera Shah" },
  { id: 2, name: "Chest X-Ray.jpg", kind: "image", tag: "Imaging", uploadedOn: "22 Apr 2024", provider: "Dr. Meera Shah" },
  { id: 3, name: "Blood Test Results.pdf", kind: "pdf", tag: "PDF", uploadedOn: "22 Apr 2024", provider: "Dr. Meera Shah" },
  { id: 4, name: "Chest X-Ray.jpg", kind: "image", tag: "Imaging", uploadedOn: "22 Apr 2024", provider: "Dr. Meera Shah" },
];

/* Details: Invoice tab */

export const payments = [
  { id: 1, date: "Mar 15, 2022", service: "Follow-up Visit", doctor: "Dr. Patel", amount: "₹300", method: "UPI", status: "Success" },
  { id: 2, date: "Mar 05, 2022", service: "Lab Tests", doctor: "", amount: "₹300", method: "Net Banking", status: "Success" },
];

/* Details: Messages tab */

export const chatMessages = [
  { id: 1, from: "support", text: "Hi! How can we help you today?" },
  { id: 2, from: "me", text: "I am facing an issue with booking an appointment." },
  { id: 3, from: "support", text: "Sorry for the inconvenience. Could you please share more details?" },
  { id: 4, from: "me", text: "Payment was deducted but booking is not confirmed." },
  { id: 5, from: "support", text: "Thank you for the details. Please share a screenshot so we can assist you better." },
];

/* Booking flow */

export const bookingData = {
  appointmentId: 1,

  // Booking steps
  steps: [
    { id: "get-started", label: "Get Started" },
    { id: "pricing", label: "Pricing" },
    { id: "lobby", label: "Lobby" },
    { id: "consultation", label: "Consultation" },
  ],

  // Step 1: Visit options
  visitFor: [
    { id: "myself", label: "Myself" },
    { id: "dependent", label: "Dependent" },
  ],

  // Step 1: Dependent options
  dependents: [
    { id: "father", label: "My Father (Age 55, Male)" },
    { id: "mother", label: "My Mother (Age 52, Female)" },
  ],

  symptomsPlaceholder: "Fever, headache, cold, body pain...",
  phonePlaceholder: "+91 98765 43210",
  emailPlaceholder: "example@email.com",

  // Steps 2 and 3: Doctor details
  doctor: {
    name: "Dr. Amit Mehta",
    specialty: "General Physician",
    consultationType: "Video",
    duration: "15 minutes",
  },

  // Step 2: Pricing
  pricing: {
    consultationFee: "₹500",
    platformFee: "₹50",
    total: "₹550",
  },

  // Step 3: Lobby
  lobby: {
    status: "Waiting",
    waitTime: "3 minutes",
  },

  deviceChecks: [
    "Camera is working",
    "Microphone is working",
    "Internet connection is stable",
  ],

  // Step 4: Consultation
  consultation: {
    patientName: "Aman Joshi",
    age: "35",
    timer: "03:21",
  },
};
