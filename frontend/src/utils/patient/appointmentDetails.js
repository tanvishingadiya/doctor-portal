/* Appointment route helpers */

export const APPOINTMENTS_PATH = "/patient/appointments";

// List page: /patient/appointments?tab=past   (tab = requests, upcoming or past)
export const listPath = (listTab) => `${APPOINTMENTS_PATH}?tab=${listTab}`;

// Details page: /patient/appointments/1/lab-orders
// (tab = summary, prescription, lab-orders, attachments, invoice, messages)
export const detailsPath = (appointmentId, tabName = "summary") =>
  `${APPOINTMENTS_PATH}/${appointmentId}/${tabName}`;

// Text colour for the Lab Orders status (Report Ready, Ordered ...)
export const getLabStatusColor = (status) => {
  if (status === "Report Ready") return "text-green-teal";
  if (status === "Ordered") return "text-statusInProgress";
  if (status === "Scheduled") return "text-dodger-blue";
  if (status === "Cancelled") return "text-glowing-brake-disc";

  return "text-dim-gray";
};