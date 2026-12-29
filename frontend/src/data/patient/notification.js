// Notification dummy data
const notificationData = [
  {
    id: 1,
    title: "Appointment Update",
    message:
      "Your appointment has been confirmed, rescheduled, or updated. Check details now.",
    time: "5 mins ago",
    type: "appointment",
    unread: true,
  },
  {
    id: 2,
    title: "New Message Received",
    message:
      "You have a new message or attachment from your doctor or support team.",
    time: "30 mins ago",
    type: "message",
    unread: false,
  },
  {
    id: 3,
    title: "New Medical Record",
    message: "A new prescription or lab report has been added to your records.",
    time: "30 mins ago",
    type: "record",
    unread: false,
  },
  {
    id: 4,
    title: "Payment & Insurance Update",
    message:
      "Your payment status or insurance update is available. View details.",
    time: "30 mins ago",
    type: "payment",
    unread: false,
  },
  {
    id: 5,
    title: "Account & Security Alert",
    message:
      "Important updates about your profile, security, or system maintenance.",
    time: "9:30 am",
    type: "system",
    unread: false,
  },
  {
    id: 6,
    title: "Payment Successful",
    message: "₹ 500 payment was received from Mr Mehta.",
    time: "9:00 am",
    type: "payment",
    unread: false,
  },
  {
    id: 7,
    title: "Important Account Update",
    message: "Complete your profile or review security alerts.",
    time: "8:30 am",
    type: "system",
    unread: false,
  },
];

export default notificationData; 