// Welcome banner: only the name changes
export const welcomeData = {
  name: "Aman",
};

// Next Appointment card
export const appointmentData = {
  time: "Tomorrow, 10:00 AM",
  doctorName: "Dr. Neha Sharma",
  speciality: "Cardiologist",
};

// Create Post card: the logged-in user
export const createPostData = {
  userName: "Aman Joshi",
  role: "Patient",
};

// Community Feed: only the posts
export const communityFeedData = {
  posts: [
    {
      id: 1,
      userName: "Aman Joshi",
      time: "5 min ago",
      text: "Feeling much better after following the doctor’s advice. Thanks everyone for the support!",
      imageKey: null,
      reactions: 18,
      likes: 18,
      comments: 5,
      saves: 54,
    },
    {
      id: 2,
      userName: "Aman Joshi",
      time: "5 min ago",
      text: "Feeling much better after following the doctor’s advice. Small changes really make a big difference! 💚",
      imageKey: "healthyDrink",
      reactions: 18,
      likes: 18,
      comments: 5,
      saves: 54,
    },
  ],
};

// Health & Medication data
export const healthMedicationData = {
  prescriptionStatus: "Active",
  reminder: {
    detail: "Amoxicillin • 8:00 AM",
    counts: { likes: 4, alerts: 2, comments: 2, repeats: 2 },
  },
  healthyLife: {
    steps: "6,200 steps",
    percent: 32,
    calories: "2,200 kcal",
  },
  vitals: {
    heartRate: { value: "78 bpm", percent: 55 },
    bloodPressure: { value: "120/80", percent: 63 },
    bloodSugar: { value: "110 mg/dL", percent: 42 },
  },
  activity: {
    plan: "Health Insurance",
    coveredUntil: "Dec 31, 2024",
    coverage: "₹5,00,000",
  },
};

// Online Doctors: only the doctors list
export const onlineDoctorsData = {
  doctors: [
    {
      id: 1,
      name: "Dr. Priya Sharma",
      avatarKey: "priya",
      status: "Online",
      specialty: "General Physician",
      location: "Mumbai, India",
      languages: "Hindi, English",
      feeLabel: "₹500 Consultation fee",
    },
    {
      id: 2,
      name: "Dr. Priya Sharma",
      avatarKey: "priya",
      status: "Online",
      specialty: "General Physician",
      location: "Mumbai, India",
      languages: "Hindi, English",
      feeLabel: "₹500 Consultation fee",
    },
  ],
};