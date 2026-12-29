import { useQuery } from '@tanstack/react-query'
import * as dashboardApi from './dashboard.api'

const normalizedRange = (range) => {
  const hasFrom = range?.from !== undefined && range.from !== null && range.from !== ''
  const hasTo = range?.to !== undefined && range.to !== null && range.to !== ''

  if (!hasFrom && !hasTo) return undefined
  if (hasFrom !== hasTo) throw new Error('Dashboard date range requires both from and to.')

  const isIsoDateOrTimestamp = (value) => {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})?)?$/.test(value)) {
      return false
    }

    const [year, month, day] = value.slice(0, 10).split('-').map(Number)
    const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)
    const daysInMonth = [31, leapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
    if (month < 1 || month > 12 || day < 1 || day > daysInMonth[month - 1]) return false

    return !Number.isNaN(Date.parse(value))
  }

  if (!isIsoDateOrTimestamp(range.from) || !isIsoDateOrTimestamp(range.to)) {
    throw new Error('Dashboard from and to must be valid ISO 8601 dates or timestamps.')
  }

  return { from: range.from, to: range.to }
}
const rangeKey = (range) => normalizedRange(range) || 'default-range'

export const dashboardKeys = {
  summary: ['admin', 'dashboard', 'summary'],
  consultations: (range) => ['admin', 'dashboard', 'consultations', rangeKey(range)],
  registrations: (range) => ['admin', 'dashboard', 'registrations', rangeKey(range)],
  appointmentTrends: (range) => ['admin', 'dashboard', 'appointment-trends', rangeKey(range)],
  activeUsers: (range) => ['admin', 'dashboard', 'active-users', rangeKey(range)],
  pendingActions: ['admin', 'dashboard', 'pending-actions'],
  systemAlerts: ['admin', 'dashboard', 'system-alerts'],
}

const queryOptions = { retry: 1 }

export const useDashboardSummary = () => useQuery({ queryKey: dashboardKeys.summary, queryFn: dashboardApi.getDashboardSummary, ...queryOptions })
export const useDashboardConsultations = (range) => useQuery({ queryKey: dashboardKeys.consultations(range), queryFn: () => dashboardApi.getDashboardConsultations(normalizedRange(range)), ...queryOptions })
export const useDashboardRegistrations = (range) => useQuery({ queryKey: dashboardKeys.registrations(range), queryFn: () => dashboardApi.getDashboardRegistrations(normalizedRange(range)), ...queryOptions })
export const useDashboardAppointmentTrends = (range) => useQuery({ queryKey: dashboardKeys.appointmentTrends(range), queryFn: () => dashboardApi.getDashboardAppointmentTrends(normalizedRange(range)), ...queryOptions })
export const useDashboardActiveUsers = (range) => useQuery({ queryKey: dashboardKeys.activeUsers(range), queryFn: () => dashboardApi.getDashboardActiveUsers(normalizedRange(range)), ...queryOptions })
export const useDashboardPendingActions = () => useQuery({ queryKey: dashboardKeys.pendingActions, queryFn: dashboardApi.getDashboardPendingActions, ...queryOptions })
export const useDashboardSystemAlerts = () => useQuery({ queryKey: dashboardKeys.systemAlerts, queryFn: dashboardApi.getDashboardSystemAlerts, ...queryOptions })
