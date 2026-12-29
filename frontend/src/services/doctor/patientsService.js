import apiClient from "../api/client";

const path = "/api/doctor/patients";

export const updateAllergies = async (patientId, original, entries) => {
  const { data } = await apiClient.put(`${path}/${encodeURIComponent(patientId)}/allergies`, { original, entries });
  return data.data;
};

export const getPatients = async ({ search, page, allergy = "all", signal }) => {
  const { data } = await apiClient.get(path, { params: { search, page, allergy, limit: 8 }, signal });
  return data;
};

export const getPatient = async (patientId, signal) => {
  const { data } = await apiClient.get(`${path}/${encodeURIComponent(patientId)}`, { signal });
  return data.data;
};

export const getPatientAppointments = async (patientId, signal) => {
  const { data } = await apiClient.get(`${path}/${encodeURIComponent(patientId)}/appointments`, { signal });
  return data.data;
};

export const getPatientNotes = async (patientId, signal) => {
  const { data } = await apiClient.get(`${path}/${encodeURIComponent(patientId)}/notes`, { signal });
  return data.data;
};

export const createPatientNote = async (patientId, note) => {
  const { data } = await apiClient.post(`${path}/${encodeURIComponent(patientId)}/notes`, { note });
  return data.data;
};

export const patientName = ({ first_name, last_name }) => [first_name, last_name].filter(Boolean).join(" ");
