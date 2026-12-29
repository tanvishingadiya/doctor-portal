/**
 * notificationsData.js  (Doctor portal)
 * ---------------------------------------------------------------------------
 *  - doctorNotifications : mock notifications (replace with API later)
 *
 * Each notification's `category` matches a tab and `type` picks a display style.
 * `to` (+ optional `state`) is the page the card opens when clicked.
 */

export const doctorNotifications = [
  {
    id: 1,
    category: "Appointments",
    type: "rescheduled",
    title: "Appointment Rescheduled",
    message: "Your 2:00 pm appointment was rescheduled to 3:00 pm",
    time: "5 mins ago",
    to: "/doctor/appointments",
  },
  {
    id: 2,
    category: "Alerts",
    type: "license",
    title: "License Expiring Soon",
    message: "Your Medical Board License expires in 1 week. Renew now",
    time: "30 mins ago",
    to: "/doctor/profile",
    state: { tab: "Credentials & Documents" }, // renew the licence
  },
  {
    id: 3,
    category: "Appointments",
    type: "request",
    title: "New Appointment Request",
    message: "New Appointment request from Dr. Mehta at 4.30 pm today",
    time: "30 mins ago",
    to: "/doctor/appointments/APT-1001", // the pending request to review
  },
  {
    id: 4,
    category: "Lobby",
    type: "lobby",
    title: "Virtual Lobby Alert",
    message: "Your patient is ready. Join Consultation Now.",
    time: "30 mins ago",
    to: "/doctor/virtuallobby",
    state: { lobbyId: "LOB-002" }, // the patient who is ready
  },
  {
    id: 5,
    category: "Prescriptions",
    type: "refill",
    title: "Prescription Refill Request",
    message: "Prescription refill request was received from Mr Mehta",
    time: "9:30 am",
    to: "/doctor/prescriptions",
  },
  {
    id: 6,
    category: "Payments",
    type: "payment",
    title: "Payment Successful",
    message: "₹ 500 Payment was received from Mr Mehta",
    time: "9:00 am",
    to: "/doctor/billing",
  },
  {
    id: 7,
    category: "Alerts",
    type: "license",
    title: "License Expiring Soon",
    message: "Your Medical Board License expires in 1 week. Renew now",
    time: "8:30 am",
    to: "/doctor/profile",
    state: { tab: "Credentials & Documents" },
  },
];
