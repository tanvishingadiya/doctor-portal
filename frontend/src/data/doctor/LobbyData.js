/**
 * LobbyData.js  (Doctor portal)
 * ---------------------------------------------------------------------------
 * Static / mock data for the Virtual Lobby (waiting room) pages:
 *   - /doctor/virtuallobby                   -> the waiting queue
 *   - /doctor/virtuallobby/video/:patientId  -> video consultation
 *   - /doctor/virtuallobby/audio/:patientId  -> audio consultation
 *   - /doctor/virtuallobby/chat/:patientId   -> chat consultation
 * Replace the queue records with API responses when the backend is ready.
 */

import patientAvatar from "../../assets/images/doctor/patient_avatar.png";

/* Messages that already exist in the chat consultation (mock)          */
const buildSeedMessages = (firstName) => [
    { id: "m1", sender: "doctor", text: `Hello ${firstName}, how can I help you today?`, time: "03:21" },
    { id: "m2", sender: "patient", text: "I have been feeling dizzy.", time: "03:22" },
    { id: "m3", sender: "doctor", text: "Since when are you experiencing this?", time: "03:21" },
    { id: "m4", sender: "patient", text: "Since yesterday evening.", time: "03:22" },
];

/* Waiting queue (mock)                                                 */
/* id            -> used in the URL of the consultation pages           */
/* patientId     -> id in the Patients list ("View Profile" opens it)   */
/* type          -> "video" | "audio" | "chat"                          */
/* status        -> queue state shown by the StatusPill component       */
/* waitingMinutes-> grows by one every minute while the page is open    */
export const lobbyQueueData = [
    {
        id: "LOB-001", patientId: "PAT-10234", name: "Aman Joshi", age: 35, avatar: patientAvatar,
        time: "9:00 AM", type: "video", status: "waiting", waitingMinutes: 8,
        shortReason: "Follow-up on blood test", reasonForVisit: "Headache and dizziness for the past week",
        duration: "30 minutes", chiefComplaint: "Quick follow-up on treatment plan",
        conditions: ["Hypertension", "Type 2 Diabetes"], risks: ["Stroke Risk"],
        medications: ["Amlodipine", "Metformin", "Paracetamol"], allergies: ["Penicillin", "Peanuts", "Dust mites"],
    },
    {
        id: "LOB-002", patientId: "PAT-10235", name: "Arjun Desai", age: 33, avatar: patientAvatar,
        time: "9:00 AM", type: "video", status: "ready", waitingMinutes: 6,
        shortReason: "Follow-up on blood test", reasonForVisit: "Chest tightness after exercise",
        duration: "30 minutes", chiefComplaint: "Chest tightness during workouts",
        conditions: ["Asthma"], risks: [],
        medications: ["Salbutamol"], allergies: ["Pollen"],
    },
    {
        id: "LOB-003", patientId: "PAT-10236", name: "Michael Chen", age: 45, avatar: patientAvatar,
        time: "9:15 AM", type: "video", status: "reconnecting", waitingMinutes: 4,
        shortReason: "Follow-up on blood test", reasonForVisit: "Joint pain in both knees",
        duration: "30 minutes", chiefComplaint: "Knee pain follow-up",
        conditions: ["Osteoarthritis", "Hypertension"], risks: ["Cardiac Risk"],
        medications: ["Ibuprofen", "Losartan"], allergies: ["Sulfa drugs"],
    },
    {
        id: "LOB-004", patientId: "PAT-10237", name: "Robert Taylor", age: 51, avatar: patientAvatar,
        time: "9:15 AM", type: "audio", status: "late", waitingMinutes: 12,
        shortReason: "Follow-up on blood test", reasonForVisit: "Trouble sleeping for two weeks",
        duration: "30 minutes", chiefComplaint: "Sleep problems and anxiety",
        conditions: ["Insomnia", "Anxiety"], risks: [],
        medications: ["Melatonin"], allergies: [],
    },
    {
        id: "LOB-005", patientId: "PAT-10238", name: "James Martinez", age: 39, avatar: patientAvatar,
        time: "9:30 AM", type: "video", status: "waiting", waitingMinutes: 10,
        shortReason: "Follow-up on blood test", reasonForVisit: "Shortness of breath while climbing stairs",
        duration: "30 minutes", chiefComplaint: "Breathlessness on exertion",
        conditions: ["Asthma", "Obesity"], risks: ["Respiratory Risk"],
        medications: ["Budesonide"], allergies: ["Latex"],
    },
    {
        id: "LOB-006", patientId: "PAT-10239", name: "Anita Verma", age: 34, avatar: patientAvatar,
        time: "9:30 AM", type: "chat", status: "ready", waitingMinutes: 9,
        shortReason: "Follow-up on blood test", reasonForVisit: "Recurring migraines",
        duration: "30 minutes", chiefComplaint: "Migraines, three times a week",
        conditions: ["Migraine"], risks: [],
        medications: ["Sumatriptan"], allergies: ["Aspirin"],
        sessionTime: "03:45", // the chat is already running when it is opened
        initialMessages: buildSeedMessages("Anita"),
    },
];
