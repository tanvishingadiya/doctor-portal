import React from 'react'
import { Outlet } from 'react-router-dom'

export const PrivateRoute = ({ allowedRoles }) => {
    return <Outlet />
}

export const PublicRoute = () => {
    return <Outlet />
}

const ProtectedRoutes = () => {
    return <Outlet />
}

export default ProtectedRoutes
