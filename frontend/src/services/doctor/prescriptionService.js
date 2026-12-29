import { API_BASE_URL, apiRequest } from "../apiClient";
import { authStore } from "../store/authStore";

const base = "/doctor/prescription";
export const listPrescriptionPatients = (params = {}) => {
  const query = new URLSearchParams(Object.entries(params).filter(([, value]) => value !== "" && value != null));
  return apiRequest(`${base}/patients?${query}`);
};
export const getPrescriptionPatient = (id) => apiRequest(`${base}/patients/${encodeURIComponent(id)}`);
export const listPatientPrescriptions = (id) => apiRequest(`${base}/patients/${encodeURIComponent(id)}/prescriptions`);
export const savePatientPrescription = (id, values, appointmentId) => apiRequest(`${base}/patients/${encodeURIComponent(id)}/prescription`, { method: "PUT", body: JSON.stringify({ diagnosis: values.diagnosis, treatment_plan: values.treatmentPlan, clinical_notes: values.clinicalNotes, ...(appointmentId ? { appointment_id: appointmentId } : {}) }) });
export const listPatientMedications = (id) => apiRequest(`${base}/patients/${encodeURIComponent(id)}/medications`);
export const addPatientMedication = (id, values) => apiRequest(`${base}/patients/${encodeURIComponent(id)}/medications`, { method: "POST", body: JSON.stringify(values) });
export const deletePatientMedication = (patientId, medicationId) => apiRequest(`${base}/patients/${encodeURIComponent(patientId)}/medications/${encodeURIComponent(medicationId)}`, { method: "DELETE" });
export const getPatientSafety = (id, medication = "") => apiRequest(`${base}/patients/${encodeURIComponent(id)}/safety${medication ? `?medication=${encodeURIComponent(medication)}` : ""}`);
export const listPatientLabOrders = (id) => apiRequest(`${base}/patients/${encodeURIComponent(id)}/lab-orders`);
export const createPatientLabOrder = (id, values, appointmentId) => apiRequest(`${base}/patients/${encodeURIComponent(id)}/lab-orders`, { method: "POST", body: JSON.stringify({ test: values.test, lab_partner: values.labPartner, instructions: values.instructions, priority: values.priority, ...(appointmentId ? { appointment_id: appointmentId } : {}) }) });
export const getLabOrder = (id) => apiRequest(`${base}/lab-orders/${encodeURIComponent(id)}`);
export const getLabOrderTracking = (id) => apiRequest(`${base}/lab-orders/${encodeURIComponent(id)}/tracking`);
export const updateLabOrderStatus = (id, status) => apiRequest(`${base}/lab-orders/${encodeURIComponent(id)}/status`, { method: "PATCH", body: JSON.stringify({ status }) });
export const uploadLabReport = (id, file) => { const body = new FormData(); body.append("file", file); return apiRequest(`${base}/lab-orders/${encodeURIComponent(id)}/report`, { method: "POST", body }); };
export const downloadLabReport = async (id) => {
  const headers = new Headers();
  const token = authStore.getToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const response = await fetch(`${API_BASE_URL}${base}/lab-orders/${encodeURIComponent(id)}/report`, { headers });
  if (!response.ok) {
    if (response.status === 401) authStore.clearSession();
    const result = await response.json().catch(() => ({}));
    throw new Error(result.message || `Download failed (${response.status})`);
  }
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = response.headers.get("content-disposition")?.match(/filename="?([^";]+)"?/i)?.[1] || `lab-report-${id}.pdf`;
  anchor.click();
  URL.revokeObjectURL(url);
};

export const mapLabOrder = (row) => {
  const date = row.ordered_at || row.order_date || row.created_at;
  const tracking = row.tracking || [];
  return {
    ...row,
    id: row.id ?? row.lab_order_id,
    test: row.test || row.test_name || "Lab test",
    fileName: row.report_file_name,
    category: row.category || "Lab",
    result: row.result || (row.report_ready ? "Review Required" : "Pending"),
    icon: String(row.report_mime_type || "").startsWith("image/") ? "image" : "pdf",
    labPartner: row.lab_partner || row.lab_name || "—",
    provider: row.ordered_by || "Assigned laboratory",
    orderDate: date ? new Date(date).toLocaleDateString("en-IN") : "—",
    uploadedOn: row.report_ready_at ? new Date(row.report_ready_at).toLocaleDateString("en-IN") : "",
    reportReady: Boolean(row.reportReady || row.report_storage_key),
    trackingSteps: tracking.map((event) => ({ label: String(event.status || "").replaceAll("_", " ").replace(/\b\w/g, (c) => c.toUpperCase()), caption: new Date(event.occurred_at || event.created_at).toLocaleString("en-IN"), isDone: true })),
  };
};
