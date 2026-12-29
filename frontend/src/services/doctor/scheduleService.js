import apiClient from "../api/client";

const path = "/api/doctor/schedule/rules";

export const getScheduleRules = async (signal) =>
  (await apiClient.get(path, { signal })).data.data;

export const saveScheduleRule = async (rule) =>
  (await apiClient.post(path, rule)).data.data;

export const updateScheduleRule = async (id, rule) =>
  (await apiClient.put(`${path}/${id}`, rule)).data.data;

export const deleteScheduleRule = async (id) => apiClient.delete(`${path}/${id}`);
