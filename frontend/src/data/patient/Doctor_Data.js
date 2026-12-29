const doctors = [
  {
    // Doctor 1: Basic Information
    id: "dr-priya-sharma",
    name: "Dr. Priya Sharma",
    specialty: "General Physician",
    experience: "8 Years",
    rating: 4.8,
    reviews: 120,
    fee: 500,
    nextAppointment: "Today at 5:30 PM",
    status: "Available",
    education: "MBBS, MD",
    hospital: "Param TeleMed",
    location: "Ahmedabad",
    language: "English, Hindi, Gujarati",
    consultationType: "Video Call",

    // Doctor's introduction
    about: "Dr. Priya Sharma is an experienced and compassionate cardiologist with over 8 years of clinical practice. She specializes in diagnosing and treating heart-related conditions with a prtient-first approach, focusing on accurate diagnosis and long-term care.",
    feedback: "Very professional and polite. Explained everything clearly and made me feel comfortable.",

    // Areas in which the doctor specializes
    expertise: [
      "Heart disease management",
      "Hypertension (high blood pressure))",
      "Preventive cardiology",
      "ECG & cardiac diagnostics",
      "Lifestyle and risk assessment",
    ],

    // Main treatment areas
    treatmentFocus: [
      "Early detection and prevention of cardiac conditions",
      "Personalized treatment plans based on patient history",
      "Long-term heart healtgh management",
      "Patient education and lifestyle improvement",
    ],
    // Services provided by the doctor
    services: [
      {
        title: "General Consultation",
        description: "Complete health evaluation and diagnosis of symptoms.",
      },
      {
        title: "Follow-up Consultation",
        description: "Review of ongoing treatment, reports, and recovery progress.",
      },
      {
        title: "Specialty Services",
        items: ["Cardiac risk assessment", "Blood pressure management", "ECG interpretation", "Preventive heart care plans"],
      },
    ],

    // Doctor's weekly availability and timings
    schedule: [
      { day: "Monday", time: "10:00 AM - 2:00 PM" },
      { day: "Tuesday", time: "11:30 AM - 3:00 PM" },
      { day: "Wednesday", time: "02:00 PM - 5:00 PM" },
      { day: "Thursday", time: "Not Available" },
      { day: "Friday", time: "04:30 PM - 8:00 PM" },
      { day: "Saturday", time: "Not Available" },
      { day: "Sunday", time: "Not Available" },
    ],
  },
  {
    // Doctor 2: Basic Information
    id: "dr-rajesh-patel",
    name: "Dr. Rajesh Patel",
    specialty: "Cardiologist",
    experience: "15 Years",
    rating: 4.9,
    reviews: 156,
    fee: 700,
    nextAppointment: "Today at 6:00 PM",
    status: "Available",
    education: "MBBS, MD, DM",
    hospital: "Param TeleMed",
    location: "Vadodara",
    language: "English, Hindi, Gujarati",
    consultationType: "Video Call",

    // Doctor's introduction
    about: "Dr. Rajesh Patel specializes in cardiovascular health and provides consultation and treatment guidance.",
    feedback: "Professional consultation with helpful advice.",

    // Areas of expertise
    expertise: [
      "Heart disease management",
      "Hypertension management",
      "Preventive cardiology",
      "ECG and cardiac diagnostics",
      "Cholesterol management",
    ],

    // Main treatment areas
    treatmentFocus: [
      "Early detection of heart diseases",
      "Personalized cardiac treatment",
      "Long-term heart health management",
      "Lifestyle and diet improvement",
    ],

    // Services provided
    services: [
      {
        title: "Cardiac Consultation",
        description: "Complete heart health evaluation and cardiovascular assessment.",
      },
      {
        title: "Follow-up Consultation",
        description: "Monitoring heart health and reviewing ongoing treatment.",
      },
      {
        title: "Specialty Services",
        items: ["Blood pressure management", "ECG interpretation", "Heart disease prevention", "Cholesterol management"],
      },
    ],

    // Weekly availability
    schedule: [
      { day: "Monday", time: "09:00 AM - 1:00 PM" },
      { day: "Tuesday", time: "Not Available" },
      { day: "Wednesday", time: "11:00 AM - 3:00 PM" },
      { day: "Thursday", time: "03:00 PM - 7:00 PM" },
      { day: "Friday", time: "Not Available" },
      { day: "Saturday", time: "05:00 PM - 8:00 PM" },
      { day: "Sunday", time: "Not Available" },
    ],
  },
  {
    // Doctor 3: Basic Information
    id: "dr-neha-mehta",
    name: "Dr. Neha Mehta",
    specialty: "Dermatologist",
    experience: "9 Years",
    rating: 4.7,
    reviews: 98,
    fee: 600,
    nextAppointment: "Tomorrow at 11:00 AM",
    status: "Busy",
    education: "MBBS, MD",
    hospital: "Param TeleMed",
    location: "Surat",
    language: "English, Hindi",
    consultationType: "Audio Call",

    // Doctor's introduction
    about: "Dr. Neha Mehta provides consultations for skin, hair, and other dermatological concerns.",
    feedback: "Helpful advice for skin care and treatment.",

    // Areas of expertise
    expertise: [
      "Skin disease diagnosis",
      "Acne and pimple treatment",
      "Hair and scalp problems",
      "Allergy and skin infections",
      "Skin care management",
    ],

    // Main treatment areas
    treatmentFocus: [
      "Healthy skin management",
      "Personalized skin treatment",
      "Hair and scalp care",
      "Prevention of skin infections",
    ],

    // Services provided
    services: [
      {
        title: "Skin Consultation",
        description: "Evaluation and treatment guidance for different skin conditions.",
      },
      {
        title: "Hair Consultation",
        description: "Consultation for hair fall and scalp-related problems.",
      },
      {
        title: "Specialty Services",
        items: ["Acne treatment", "Skin allergy management", "Hair fall consultation", "Skin care guidance"],
      },
    ],

    // Weekly availability
    schedule: [
      { day: "Monday", time: "Not Available" },
      { day: "Tuesday", time: "10:30 AM - 2:00 PM" },
      { day: "Wednesday", time: "Not Available" },
      { day: "Thursday", time: "12:00 PM - 4:00 PM" },
      { day: "Friday", time: "03:30 PM - 7:00 PM" },
      { day: "Saturday", time: "10:00 AM - 1:00 PM" },
      { day: "Sunday", time: "Not Available" },
    ],
  },
  {
    // Doctor 4: Basic Information
    id: "dr-amit-shah",
    name: "Dr. Amit Shah",
    specialty: "General Physician",
    experience: "7 Years",
    rating: 4.6,
    reviews: 85,
    fee: 400,
    nextAppointment: "Today at 4:30 PM",
    status: "Available",
    education: "MBBS",
    hospital: "Param TeleMed",
    location: "Ahmedabad",
    language: "English, Gujarati",
    consultationType: "Chat",

    // Doctor's introduction
    about: "Dr. Amit Shah provides general health consultations and preventive healthcare guidance.",
    feedback: "Friendly doctor with clear instructions.",

    // Areas of expertise
    expertise: [
      "General health assessment",
      "Fever and cold treatment",
      "Blood pressure monitoring",
      "Preventive healthcare",
      "Common illness management",
    ],

    // Main treatment areas
    treatmentFocus: [
      "Early diagnosis of common illnesses",
      "Preventive health management",
      "Personalized healthcare guidance",
      "Healthy lifestyle improvement",
    ],

    // Services provided
    services: [
      {
        title: "General Consultation",
        description: "Diagnosis and treatment guidance for common health problems.",
      },
      {
        title: "Follow-up Consultation",
        description: "Review of patient health and treatment progress.",
      },
      {
        title: "Preventive Services",
        items: ["Routine health checkups", "Blood pressure monitoring", "Health and lifestyle guidance"],
      },
    ],

    // Weekly availability
    schedule: [
      { day: "Monday", time: "09:30 AM - 1:00 PM" },
      { day: "Tuesday", time: "11:00 AM - 3:00 PM" },
      { day: "Wednesday", time: "Not Available" },
      { day: "Thursday", time: "02:30 PM - 6:00 PM" },
      { day: "Friday", time: "04:00 PM - 8:00 PM" },
      { day: "Saturday", time: "Not Available" },
      { day: "Sunday", time: "Not Available" },
    ],
  },

  {
    // Doctor 5: Basic Information
    id: "dr-kavita-desai",
    name: "Dr. Kavita Desai",
    specialty: "Cardiologist",
    experience: "11 Years",
    rating: 4.8,
    reviews: 112,
    fee: 800,
    nextAppointment: "Tomorrow at 10:00 AM",
    status: "Available",
    education: "MBBS, MD, DM",
    hospital: "Param TeleMed",
    location: "Vadodara",
    language: "English, Hindi, Gujarati",
    consultationType: "Video Call",

    // Doctor's introduction
    about: "Dr. Kavita Desai provides consultations related to heart health and cardiovascular wellness.",
    feedback: "Good consultation and detailed explanations.",

    // Areas of expertise
    expertise: [
      "Heart disease management",
      "Cardiovascular assessment",
      "Hypertension management",
      "ECG interpretation",
      "Preventive cardiology",
    ],

    // Main treatment areas
    treatmentFocus: [
      "Early detection of cardiac conditions",
      "Personalized heart treatment",
      "Long-term cardiovascular wellness",
      "Lifestyle and risk management",
    ],
    // Services provided
    services: [
      {
        title: "Heart Consultation",
        description: "Complete cardiovascular evaluation and heart health guidance.",
      },
      {
        title: "Follow-up Consultation",
        description: "Monitoring heart conditions and treatment progress.",
      },
      {
        title: "Specialty Services",
        items: ["Cardiac risk assessment", "Blood pressure management", "ECG interpretation", "Preventive heart care"],
      },
    ],
    // Weekly availability
    schedule: [
      { day: "Monday", time: "10:00 AM - 2:00 PM" },
      { day: "Tuesday", time: "Not Available" },
      { day: "Wednesday", time: "12:30 PM - 4:00 PM" },
      { day: "Thursday", time: "Not Available" },
      { day: "Friday", time: "03:00 PM - 7:00 PM" },
      { day: "Saturday", time: "10:00 AM - 1:00 PM" },
      { day: "Sunday", time: "Not Available" },
    ],
  },
  {
    // Doctor 6: Basic Information
    id: "dr-mehul-joshi",
    name: "Dr. Mehul Joshi",
    specialty: "Dermatologist",
    experience: "5 Years",
    rating: 4.5,
    reviews: 67,
    fee: 500,
    nextAppointment: "Today at 7:00 PM",
    status: "Busy",
    education: "MBBS, MD",
    hospital: "Param TeleMed",
    location: "Surat",
    language: "English, Hindi, Gujarati",
    consultationType: "Audio Call",
    // Doctor's introduction
    about: "Dr. Mehul Joshi provides consultations for common skin and hair concerns.",
    feedback: "Useful guidance for common skin concerns.",
    // Areas of expertise
    expertise: [
      "Common skin conditions",
      "Acne treatment",
      "Hair and scalp care",
      "Skin allergy management",
      "Basic dermatological care",
    ],
    // Main treatment areas
    treatmentFocus: [
      "Diagnosis of skin problems",
      "Personalized skin care plans",
      "Hair health management",
      "Prevention of common skin conditions",
    ],
    // Services provided
    services: [
      {
        title: "Dermatology Consultation",
        description: "Consultation for common skin and dermatological conditions.",
      },
      {
        title: "Follow-up Consultation",
        description: "Review of skin treatment and recovery progress.",
      },
      {
        title: "Specialty Services",
        items: ["Acne care", "Hair fall guidance", "Skin allergy consultation", "Skin care recommendations"],
      },
    ],
    // Weekly availability
    schedule: [
      { day: "Monday", time: "Not Available" },
      { day: "Tuesday", time: "10:00 AM - 1:00 PM" },
      { day: "Wednesday", time: "01:00 PM - 4:00 PM" },
      { day: "Thursday", time: "Not Available" },
      { day: "Friday", time: "04:00 PM - 7:00 PM" },
      { day: "Saturday", time: "Not Available" },
      { day: "Sunday", time: "Not Available" },
    ],
  },
];

// Filter dropdowns shown on the doctor list page.
export const filterOptions = [
  {
    key: "availability",
    label: "Availability",
    options: [
      ["Today", "Today"],
      ["Tomorrow", "Tomorrow"],
      ["This Week", "This Week"],
    ],
  },
  {
    key: "location",
    label: "Location",
    options: [
      ["Vadodara", "Vadodara"],
      ["Ahmedabad", "Ahmedabad"],
      ["Surat", "Surat"],
    ],
  },
  {
    key: "specialty",
    label: "Specialty",
    options: [
      ["General Physician", "General Physician"],
      ["Cardiologist", "Cardiologist"],
      ["Dermatologist", "Dermatologist"],
    ],
  },
  {
    key: "language",
    label: "Language",
    options: [
      ["English", "English"],
      ["Hindi", "Hindi"],
      ["Gujarati", "Gujarati"],
    ],
  },
  {
    key: "consultation",
    label: "Consultation Type",
    options: [["Chat", "Chat"], ["Video", "Video"]],
  },
  {
    key: "fee",
    label: "Fee Range",
    options: [
      ["below-500", "Below ₹500"],
      ["above-500", "Above ₹500"],
      ["above-1000", "Above ₹1000"],
    ],
  },
  {
    key: "rating",
    label: "Rating",
    options: [
      ["1", "1 Star & Below"],
      ["2", "2 Stars & Below"],
      ["3", "3 Stars & Below"],
      ["4", "4 Stars & Below"],
      ["5", "5 Stars & Below"],
    ],
  },
];

export default doctors;
