import React, { useEffect, useState } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { authStore } from '../services/store/authStore'

const PrivateRoutes = ({ allowedRoles }) => {
    const [session, setSession] = useState(() => authStore.getSession())
    useEffect(() => authStore.subscribe(() => setSession(authStore.getSession())), [])
    if (!session) return <Navigate to="/auth" replace />

    const roleById = { 1: 'admin', 2: 'doctor', 3: 'patient', 4: 'support' }
    const role = roleById[session.user.role_id]
    const allowed = (allowedRoles || []).map((item) => String(item).toLowerCase())
    if (!role || !allowed.includes(role)) {
        const homeByRole = {
            admin: '/admin',
            doctor: '/doctor/dashboard',
            patient: '/patient/dashboard',
            support: '/support/my-tickets',
        }
        return <Navigate to={homeByRole[role] || '/auth'} replace />
    }
    return <Outlet />
}

export default PrivateRoutes
