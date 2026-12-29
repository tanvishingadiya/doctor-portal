import { apiRequest } from "../apiClient";

export const getPatientProfile = () => apiRequest("/patient/profile");

export const updatePatientProfile = (profile) =>
  apiRequest("/patient/profile", {
    method: "PATCH",
    body: JSON.stringify(profile),
  });
