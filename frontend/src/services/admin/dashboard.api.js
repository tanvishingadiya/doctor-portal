import apiClient from '../api/client'

const getData = async (path, params) => (await apiClient.get(`/api/admin/dashboard${path}`, { params })).data.data

export const getDashboardSummary = () => getData('/summary')
export const getDashboardConsultations = (range) => getData('/consultations', range)
export const getDashboardRegistrations = (range) => getData('/registrations', range)
export const getDashboardAppointmentTrends = (range) => getData('/appointment-trends', range)
export const getDashboardActiveUsers = (range) => getData('/active-users', range)
export const getDashboardPendingActions = () => getData('/pending-actions')
export const getDashboardSystemAlerts = () => getData('/system-alerts')
