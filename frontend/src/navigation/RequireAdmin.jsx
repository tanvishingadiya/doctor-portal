import { useSyncExternalStore } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { authStore } from '../services/store/authStore'
import { useAuthSession } from '../services/auth/auth.queries'
import { useQueryClient } from '@tanstack/react-query'

const ADMIN_ROLE_ID = 1

export default function RequireAdmin() {
  const session = useSyncExternalStore(authStore.subscribe, authStore.getSession, () => null)
  const queries = useQueryClient()
  const query = useAuthSession(session?.sessionId, { enabled: Boolean(session?.token) })

  if (!session?.token) return <Navigate to="/auth/admin" replace />
  if (query.isLoading) return <div role="status" className="p-6">Verifying your session…</div>
  if (query.error?.response?.status === 401) {
    authStore.clearSession()
    queries.removeQueries({ queryKey: ['auth', 'session'] })
    return <Navigate to="/auth/admin" replace />
  }
  if (query.error?.response?.status === 403 || (!query.isError && query.data?.data?.roleId !== ADMIN_ROLE_ID)) {
    return <div role="alert" className="p-6">You do not have permission to access the Admin portal. <button type="button" onClick={() => { authStore.clearSession(); queries.clear() }} className="underline">Sign out</button></div>
  }
  if (query.isError) return <div role="alert" className="p-6">Unable to verify your session. Check your connection and retry. <button type="button" onClick={() => query.refetch()} className="underline">Retry</button></div>
  return <Outlet />
}
