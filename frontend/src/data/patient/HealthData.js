// Mock data for the My Health tabs (no backend yet).
// Later, this can be replaced by data coming from src/services/.
import fitbitIcon from "../../assets/icons/patient/fitbit.svg";
import appleHealthIcon from "../../assets/icons/patient/apple_health.svg";
import googleFitIcon from "../../assets/icons/patient/google_fit.svg";
import samsungHealthIcon from "../../assets/icons/patient/samsung_health.svg";

// ---------- My Lifestyle ----------
export const basicInfo = {
  height: "170 cm",
  weight: "65 kg",
};

// answer: true = Yes, false = No
export const lifestyleQuestions = [
  { id: "sleep", question: "Do you get at least 7 hours of sleep daily?", answer: true },
  { id: "exercise", question: "Do you exercise regularly?", answer: true },
  { id: "fluShots", question: "Do you get yearly flu shots?", answer: true },
  { id: "smoke", question: "Do you smoke or use tobacco?", answer: false },
  { id: "alcohol", question: "Do you drink alcohol?", answer: false },
  { id: "drugs", question: "Do you use recreational drugs?", answer: false },
  { id: "headgear", question: "Do you wear protective headgear for activities?", answer: true },
  { id: "diabetic", question: "Are you or have you ever been diabetic?", answer: true },
];

// ---------- My Family History ----------
// Order matters: the grid fills left to right, row by row.
export const familyConditions = [
  { id: "asthma", label: "Asthma", checked: false },
  { id: "cancer", label: "Cancer", checked: false },
  { id: "diabetes", label: "Diabetes", checked: false },
  { id: "heartDisease", label: "Heart disease", checked: false },
  { id: "highBloodPressure", label: "High blood pressure", checked: false },
  { id: "stroke", label: "Stroke", checked: false },
  { id: "thyroid", label: "Thyroid disease", checked: false },
  { id: "cholesterol", label: "Elevated cholesterol", checked: true },
  { id: "seasonalAllergies", label: "Seasonal allergies", checked: false },
  { id: "metabolic", label: "Metabolic disease", checked: false },
  { id: "earlyDeath", label: "Early/unexplained death", checked: true },
  { id: "other", label: "Other", checked: false },
];

// ---------- Connected Devices ----------
// connected: true  -> icons work. false -> icons are gray and disabled.
export const devices = [
  { id: "fitbit", name: "Fitbit", icon: fitbitIcon, connected: true },
  { id: "appleHealth", name: "Apple Health", icon: appleHealthIcon, connected: false },
  { id: "googleFit", name: "Google Fit", icon: googleFitIcon, connected: false },
  { id: "samsungHealth", name: "Samsung Health", icon: samsungHealthIcon, connected: false },
];

// percent = how full the bar is (0 to 100)
export const fitbitDetails = {
  lastSync: "2 minutes ago",
  deviceName: "Fitbit Charge 5",
  deviceId: "FB-98345",
  connectedSince: "12 Feb 2026",
  metrics: [
    { id: "steps", label: "Steps Today", value: "8,450", percent: 50, color: "#AEBBF0" },
    { id: "heartRate", label: "Heart Rate", value: "78 bpm", percent: 70, color: "#F5A5A5" },
    { id: "calories", label: "Calories Burned", value: "1,250 kcal", percent: 58, color: "#F7D68C" },
    { id: "sleep", label: "Sleep Duration", value: "7h 10m", percent: 75, color: "#9BF59B" },
  ],
};

export const dataPermissions = [
  { id: "steps", label: "Steps", checked: false },
  { id: "heartRate", label: "Heart Rate", checked: false },
  { id: "sleepData", label: "Sleep Data", checked: false },
  { id: "calories", label: "Calories", checked: false },
];