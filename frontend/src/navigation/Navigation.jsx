import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import AdminNavigation from './AdminNavigation'
import DoctorNavigation from './DoctorNavigation'
import PatientNavigation from './PatientNavigation'
import SupportNavigation from './SupportNavigation'
import AuthNavigation from './AuthNavigation'
import PrivateRoutes from './PrivateRoutes'

const Navigation = () => {
    return (
        <Router>
            <Routes>
                {/* -------------------- Main Portals -------------------- */}
                <Route element={<PrivateRoutes allowedRoles={['admin']} />}><Route path="/admin/*" element={<AdminNavigation />} /></Route>
                <Route element={<PrivateRoutes allowedRoles={['doctor']} />}><Route path="/doctor/*" element={<DoctorNavigation />} /></Route>
                <Route element={<PrivateRoutes allowedRoles={['patient']} />}><Route path="/patient/*" element={<PatientNavigation />} /></Route>
                <Route element={<PrivateRoutes allowedRoles={['support']} />}><Route path="/support/*" element={<SupportNavigation />} /></Route>

                {/* -------------------- Auth Routes -------------------- */}
                <Route path="/auth/*" element={<AuthNavigation />} />

                {/* -------------------- Fallback / Default -------------------- */}
                <Route path="/" element={<Navigate to="/auth" replace />} />
                <Route path="*" element={<Navigate to="/auth" replace />} />
            </Routes>
        </Router>
    )
}

export default Navigation
