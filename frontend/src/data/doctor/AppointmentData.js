/**
 * AppointmentData.js  (Doctor portal)
 * ---------------------------------------------------------------------------
 * Static / mock data for the Doctor > Appointments pages
 * (the list page and the request-review page).
 * Everything here is frontend-only placeholder records for the doctor appointment pages.
 */

import patientAvatar from "../../assets/images/doctor/patient_avatar.png";
import dashboardPatientAvatar from "../../assets/images/doctor/patient_avatar.png";
import { appointmentRequests } from "./dashboardData";

/* Dates used by the calendar of the date filter                       */
/* MOCK_TODAY is "today" for the mock data below (the "today" rows are  */
/* scheduled on this date). When the API is connected, replace it with  */
/* the real current date.                                               */

/* Mock appointments                                                    */
/* id            -> shown in search and used in the URL                 */
/*                  (/doctor/appointments/:id)                          */
/* requestId     -> "Request ID" shown on the request-review page       */
/* date          -> "today" | "tomorrow" | "past" (used by the date filter)*/
/* scheduledDate -> real calendar date (YYYY-MM-DD) shown on the page   */
/* duration      -> minutes                                             */
/* Pending appointments are the "Pending Requests" the doctor can review.*/
const appointmentRecords = [
    { id: "APT-1001", requestId: "APT-REQ-001", date: "today", scheduledDate: "2026-02-27", time: "9:00 AM", duration: 30, reason: "Headache and dizziness for the past week", patient: { name: "Aman Joshi", age: 35, avatar: patientAvatar }, type: "video", status: "pending" },
    { id: "APT-1002", requestId: "APT-REQ-002", date: "today", scheduledDate: "2026-02-27", time: "9:30 AM", duration: 30, reason: "Follow-up on blood pressure medication", patient: { name: "Priya Sharma", age: 29, avatar: patientAvatar }, type: "video", status: "confirmed" },
    { id: "APT-1003", requestId: "APT-REQ-003", date: "today", scheduledDate: "2026-02-27", time: "10:00 AM", duration: 30, reason: "Persistent back pain", patient: { name: "Rohan Mehta", age: 42, avatar: patientAvatar }, type: "video", status: "waiting" },
    { id: "APT-1004", requestId: "APT-REQ-004", date: "today", scheduledDate: "2026-02-27", time: "10:30 AM", duration: 45, reason: "Diabetes check-up and diet review", patient: { name: "Neha Patel", age: 31, avatar: patientAvatar }, type: "video", status: "in-progress" },
    { id: "APT-1005", requestId: "APT-REQ-005", date: "today", scheduledDate: "2026-02-27", time: "11:00 AM", duration: 30, reason: "Review of lab results", patient: { name: "Karan Singh", age: 47, avatar: patientAvatar }, type: "video", status: "completed" },
    { id: "APT-1006", requestId: "APT-REQ-006", date: "today", scheduledDate: "2026-02-27", time: "11:30 AM", duration: 30, reason: "Skin rash on the arms", patient: { name: "Sneha Iyer", age: 26, avatar: patientAvatar }, type: "video", status: "cancelled" },
    { id: "APT-1007", requestId: "APT-REQ-007", date: "today", scheduledDate: "2026-02-27", time: "12:00 PM", duration: 30, reason: "Seasonal allergy symptoms", patient: { name: "Vikram Rao", age: 53, avatar: patientAvatar }, type: "video", status: "no-show" },
    { id: "APT-1008", requestId: "APT-REQ-008", date: "tomorrow", scheduledDate: "2026-02-28", time: "9:00 AM", duration: 30, reason: "Routine health check", patient: { name: "Meera Nair", age: 38, avatar: patientAvatar }, type: "video", status: "confirmed" },
    { id: "APT-1009", requestId: "APT-REQ-009", date: "tomorrow", scheduledDate: "2026-02-28", time: "10:00 AM", duration: 30, reason: "Chest tightness after exercise", patient: { name: "Arjun Desai", age: 33, avatar: patientAvatar }, type: "video", status: "pending" },
    { id: "APT-1010", requestId: "APT-REQ-010", date: "tomorrow", scheduledDate: "2026-02-28", time: "11:00 AM", duration: 30, reason: "Joint pain in both knees", patient: { name: "Michael Chen", age: 45, avatar: patientAvatar }, type: "video", status: "pending" },
    { id: "APT-1011", requestId: "APT-REQ-011", date: "tomorrow", scheduledDate: "2026-02-28", time: "1:00 PM", duration: 30, reason: "Trouble sleeping for two weeks", patient: { name: "Robert Taylor", age: 51, avatar: patientAvatar }, type: "video", status: "pending" },
    { id: "APT-1012", requestId: "APT-REQ-012", date: "tomorrow", scheduledDate: "2026-02-28", time: "4:00 PM", duration: 30, reason: "Shortness of breath while climbing stairs", patient: { name: "James Martinez", age: 39, avatar: patientAvatar }, type: "video", status: "pending" },
    { id: "APT-1013", requestId: "APT-REQ-013", date: "tomorrow", scheduledDate: "2026-02-28", time: "2:00 PM", duration: 30, reason: "Recurring migraines", patient: { name: "Anita Verma", age: 34, avatar: patientAvatar }, type: "video", status: "pending" },
    { id: "APT-1014", requestId: "APT-REQ-014", date: "tomorrow", scheduledDate: "2026-02-28", time: "3:00 PM", duration: 45, reason: "Cholesterol management", patient: { name: "Sanjay Gupta", age: 58, avatar: patientAvatar }, type: "video", status: "pending" },
    { id: "APT-1015", requestId: "APT-REQ-015", date: "tomorrow", scheduledDate: "2026-02-28", time: "5:00 PM", duration: 30, reason: "Stomach pain after meals", patient: { name: "Pooja Kulkarni", age: 27, avatar: patientAvatar }, type: "video", status: "pending" },
    { id: "APT-1016", requestId: "APT-REQ-016", date: "past", scheduledDate: "2026-02-26", time: "3:00 PM", duration: 30, reason: "Follow-up after antibiotic course", patient: { name: "Kavya Menon", age: 41, avatar: patientAvatar }, type: "video", status: "completed" },
    { id: "APT-1017", requestId: "APT-REQ-017", date: "past", scheduledDate: "2026-02-26", time: "4:30 PM", duration: 30, reason: "Blood sugar review", patient: { name: "Dev Malhotra", age: 56, avatar: patientAvatar }, type: "video", status: "no-show" },
    { id: "APT-1018", requestId: "APT-REQ-018", date: "past", scheduledDate: "2026-02-25", time: "9:30 AM", duration: 45, reason: "Annual health check", patient: { name: "Ishita Bose", age: 30, avatar: patientAvatar }, type: "video", status: "completed" },
    ...appointmentRequests.map((request) => ({
        id: `DASH-${request.id}`,
        requestId: `DASH-REQ-${request.id}`,
        date: "today",
        scheduledDate: "2026-02-27",
        time: request.time,
        duration: 30,
        reason: request.reason,
        patient: {
            name: request.patientName,
            age: request.age,
            avatar: dashboardPatientAvatar,
        },
        type: "video",
        status: "pending",
    })),
];

/* Every appointment carries the id of its patient (the backend sends it with  */
/* the appointment). The eye icon opens /doctor/patients/:patientId with it.   */
/* Mock ids below point at patients that exist in PatientData.js.             */
const MOCK_PATIENT_IDS = { "Aman Joshi": "PAT-10234", "Sophie Patel": "PAT-10241" };
const DEFAULT_PATIENT_ID = "PAT-10234";

export const appointmentsData = appointmentRecords.map((appointment) => ({
    ...appointment,
    patient: { ...appointment.patient, patientId: MOCK_PATIENT_IDS[appointment.patient.name] ?? DEFAULT_PATIENT_ID },
}));

/* Patient medical profiles shown on the request-review page            */
/* Keyed by patient name. Patients without an entry use the empty      */
/* profile below (the page then shows "None reported").                 */
export const emptyPatientProfile = {
    conditions: [],
    allergies: [],
    medications: [],
    risks: [],
    contact: null,
};

export const patientProfilesData = {
    "Aman Joshi": {
        conditions: ["Migraine", "Hypertension", "Diabetes"],
        allergies: ["Penicillin", "Peanuts", "Dust mites"],
        medications: ["Amlodipine", "Metformin", "Paracetamol"],
        risks: ["Stroke Risk"],
        contact: { name: "Emily Chen", relation: "Wife", phone: "(123) 456-7890" },
    },
    "Arjun Desai": {
        conditions: ["Asthma"],
        allergies: ["Pollen"],
        medications: ["Salbutamol"],
        risks: [],
        contact: { name: "Kavita Desai", relation: "Mother", phone: "(123) 555-0142" },
    },
    "Michael Chen": {
        conditions: ["Osteoarthritis", "Hypertension"],
        allergies: ["Sulfa drugs"],
        medications: ["Ibuprofen", "Losartan"],
        risks: ["Cardiac Risk"],
        contact: { name: "Linda Chen", relation: "Spouse", phone: "(123) 555-0178" },
    },
    "Robert Taylor": {
        conditions: ["Insomnia", "Anxiety"],
        allergies: [],
        medications: ["Melatonin"],
        risks: [],
        contact: { name: "Susan Taylor", relation: "Sister", phone: "(123) 555-0119" },
    },
    "James Martinez": {
        conditions: ["Asthma", "Obesity"],
        allergies: ["Latex"],
        medications: ["Budesonide"],
        risks: ["Respiratory Risk"],
        contact: { name: "Maria Martinez", relation: "Wife", phone: "(123) 555-0163" },
    },
    "Anita Verma": {
        conditions: ["Migraine"],
        allergies: ["Aspirin"],
        medications: ["Sumatriptan"],
        risks: [],
        contact: { name: "Rahul Verma", relation: "Husband", phone: "(123) 555-0105" },
    },
    "Sanjay Gupta": {
        conditions: ["High cholesterol", "Type 2 diabetes"],
        allergies: [],
        medications: ["Atorvastatin", "Metformin"],
        risks: ["Heart Disease Risk"],
        contact: { name: "Neeta Gupta", relation: "Wife", phone: "(123) 555-0191" },
    },
    "Pooja Kulkarni": {
        conditions: ["Gastritis"],
        allergies: ["Dust mites"],
        medications: ["Pantoprazole"],
        risks: [],
        contact: { name: "Anil Kulkarni", relation: "Father", phone: "(123) 555-0127" },
    },
};

/** Returns the medical profile of a patient (or an empty one if unknown). */
export const getPatientProfile = (patientName) =>
    patientProfilesData[patientName] ?? emptyPatientProfile;

// Pages of the Appointments module (also linked from other modules)
/** Requests waiting for the doctor's review (mock - the backend sends this list). */
export const pendingRequestsData = [
    { id: "APT-1001", patientName: "Aman Joshi", slot: "Feb 27, 9:00 AM" },
    { id: "APT-1009", patientName: "Arjun Desai", slot: "Feb 28, 10:00 AM" },
    { id: "APT-1010", patientName: "Michael Chen", slot: "Feb 28, 11:00 AM" },
    { id: "APT-1011", patientName: "Robert Taylor", slot: "Feb 28, 1:00 PM" },
    { id: "APT-1012", patientName: "James Martinez", slot: "Feb 28, 4:00 PM" },
    { id: "APT-1013", patientName: "Anita Verma", slot: "Feb 28, 2:00 PM" },
    { id: "APT-1014", patientName: "Sanjay Gupta", slot: "Feb 28, 3:00 PM" },
    { id: "APT-1015", patientName: "Pooja Kulkarni", slot: "Feb 28, 5:00 PM" },
];
