// -------------------------------------------------------- All imports ----------------------------------------------------//
import { Routes, Route } from 'react-router-dom'
import AuthLayout from '../layout/auth/AuthLayout'
import Auth from "../pages/auth/Auth";
import PatientRegistration from '../pages/auth/patient/register/PatientRegistration'
import PatientVerify from '../pages/auth/patient/register/PatientVerify'
import PatientPersonalInfo from '../pages/auth/patient/register/PatientPersonalInfo'
import PatientHealthInfo from '../pages/auth/patient/register/PatientHealthInfo'
import PatientConsent from '../pages/auth/patient/register/PatientConsent'
import PatientFinal from '../pages/auth/patient/register/PatientFinal'
import Admin from "../pages/auth/admin/AdminLogin";
import AdminForgotPassword from "../pages/auth/admin/AdminForgotPassword";
import DoctorSignIn from '../pages/auth/doctor/DoctorSignIn'
import PatientSignIn from '../pages/auth/patient/PatientSignIn'
import SupportLogin from '../pages/auth/support/Support'
import SupportRegister from '../pages/auth/support/SupportRegister'
import SupportForgotPassword from '../pages/auth/support/SupportForgotPassword'
import DoctorRegistration from '../pages/auth/doctor/register/DoctorRegistration' //(temporarily)
import DoctorVerify from '../pages/auth/doctor/register/DoctorVerify'//(temporarily)
import DoctorDetails from '../pages/auth/doctor/register/DoctorDetails'//(temporarily)
import DoctorInfo from '../pages/auth/doctor/register/DoctorInfo'//(temporarily)
import DoctorDocuments from '../pages/auth/doctor/register/DoctorDocuments'//(temporarily)
import DoctorConsent from '../pages/auth/doctor/register/DoctorConsent'//(temporarily)
import DoctorSubmit from '../pages/auth/doctor/register/DoctorSubmit'//(temporarily)

// -------------------------------------------------------- Auth Routes ----------------------------------------------------//

// All the routes of the auth section: role selection, sign in, register, verification and forgot password
const AuthNavigation = () => {
    return (
        <Routes>

            {/* ----------------------------------------------- Role Selection Page ----------------------------------------------- */}

            {/* AuthPage WITHOUT AuthLayout */}
            {/* The first page of the auth section, where the user chooses a role */}
            <Route path="/" element={<Auth />} />

            {/* ----------------------------------------------- Pages with AuthLayout ----------------------------------------------- */}

            {/* Other auth pages WITH AuthLayout */}
            {/* AuthLayout is the shared card around these pages, and each page opens inside it */}
            <Route element={<AuthLayout />}>
                {/* Admin: shared email/password login for provisioned accounts */}
                <Route path="admin" element={<Admin />} />


                {/* Doctor and Patient: sign in pages */}
                <Route path="patient-signin" element={<PatientSignIn />} />
                <Route path="doctor-signin" element={<DoctorSignIn />} />

                {/* Patient registration: one page for each step, from the account details to the final page */}
                <Route path="Patient-register" element={<PatientRegistration />} />
                <Route path="Patient-verify" element={<PatientVerify />} />
                <Route path="Patient-personalinfo" element={<PatientPersonalInfo />} />
                <Route path="Patient-healthinfo" element={<PatientHealthInfo />} />
                <Route path="Patient-consent" element={<PatientConsent />} />
                <Route path="Patient-final" element={<PatientFinal />} />


                {/* Support: login and register pages */}
                <Route path="support" element={<SupportLogin />} />
                <Route path="support-register" element={<SupportRegister />} />

                {/* Doctor registration: one page for each step, from the account details to the final submit */}
                <Route path="doctor-register" element={<DoctorRegistration />} />
                <Route path="doctor-verify" element={<DoctorVerify />} />
                <Route path="doctor-details" element={<DoctorDetails />} />
                <Route path="doctor-info" element={<DoctorInfo />} />
                <Route path="doctor-documents" element={<DoctorDocuments />} />
                <Route path="doctor-consent" element={<DoctorConsent />} />
                <Route path="doctor-submit" element={<DoctorSubmit />} />

            </Route>

            {/* ----------------------------------------------- Forgot Password ----------------------------------------------- */}

            {/* Forgot Password: compact card (hugs its content, centered) */}
            <Route element={<AuthLayout compact />}>
                <Route path="admin-forgot-password" element={<AdminForgotPassword />} />
                <Route path="support-forgot-password" element={<SupportForgotPassword />} />
            </Route>

        </Routes>
    )
}

export default AuthNavigation