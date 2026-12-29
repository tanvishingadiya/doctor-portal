import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { login } from '../../../../services/auth/auth.api'
import apiClient from '../../../../services/api/client'
import DoctorLogoBox from '../../../../components/auth/doctor/DoctorLogoBox'
import blueCircleTick from '../../../../assets/icons/auth/blue-circle-tick.svg'

const uploadRegistrationDocument = async (baseUrl, token, documentType, file) => {
  if (!file) return

  const formData = new FormData()
  formData.append('file', file)
  const response = await fetch(
    `${baseUrl}/api/doctor/profile/documents/${encodeURIComponent(documentType)}`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    },
  )
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(data.message || `Could not upload ${file.name}.`)
  }
}

const DoctorSubmit = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const formData = location.state?.formData
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isComplete, setIsComplete] = useState(Boolean(location.state?.registrationComplete))
  const [submitError, setSubmitError] = useState('')
  const hasAutoSubmitted = useRef(false)

  const submitRegistration = async () => {
    if (!formData?.email || !formData?.password) {
      setSubmitError('Registration details are missing. Return to the registration form and try again.')
      return
    }

    setIsSubmitting(true)
    setSubmitError('')
    try {
      const authResponse = await login({ email: formData.email, password: formData.password })
      if (!authResponse?.token || authResponse.data?.role_id !== 2) {
        throw new Error('Could not authenticate the new doctor account. Please sign in and try again.')
      }

      const baseUrl = (apiClient.defaults.baseURL || '').replace(/\/$/, '')
      const headers = { Authorization: `Bearer ${authResponse.token}` }
      const profileResponse = await apiClient.patch(
        '/api/doctor/profile/registration',
        {
          licenseNumber: formData.licenseNumber,
          issuingAuthority: formData.issuingAuthority,
          licenseCountry: formData.licenseCountry || formData.country,
          licenseState: formData.licenseState || formData.state,
          expiryDate1: formData.expiryDate1,
          expiryDate2: formData.expiryDate2,
          expiryDate3: formData.expiryDate3,
          clinicName: formData.clinicName,
          country: formData.country,
          state: formData.state,
          languages: formData.languages,
          consultationFee: formData.consultationFee,
          consultationType: formData.consultationType,
        },
        { headers },
      )
      if (!profileResponse.data?.success) {
        throw new Error(profileResponse.data?.message || 'Could not save registration details.')
      }

      const documents = [
        ['medicalLicense', formData.medicalLicense],
        ['specialtyCertifications', formData.qualification],
        ['governmentId', formData.governmentId],
      ]
      const existingResponse = await apiClient.get('/api/doctor/profile/documents', { headers })
      const existingDocuments = existingResponse.data?.data || []
      for (const [documentType, file] of documents) {
        if (file && existingDocuments.some((document) =>
          document.documentType === documentType &&
          document.originalName === file.name &&
          Number(document.sizeBytes) === file.size
        )) continue
        await uploadRegistrationDocument(baseUrl, authResponse.token, documentType, file)
      }

      setIsComplete(true)
      navigate('/auth/doctor-submit', {
        replace: true,
        state: { registrationComplete: true },
      })
    } catch (error) {
      setSubmitError(
        error.response?.data?.message || error.message || 'Could not submit registration. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const submitRef = useRef(submitRegistration)
  submitRef.current = submitRegistration

  useEffect(() => {
    if (isComplete || hasAutoSubmitted.current) return
    hasAutoSubmitted.current = true
    submitRef.current()
  }, [isComplete])

  const handleSignIn = () => navigate('/auth/doctor-signin')
  const handleHome = () => navigate('/auth')

  return (
    <div className="w-full font-lato">
      <header className="flex flex-col items-center gap-[14px] text-center">
        <div className="relative">
          <div className="relative left-[-4px] top-[8px]"><DoctorLogoBox /></div>
          <img src={blueCircleTick} alt="Registration status" className="absolute -right-[6px] top-0 h-[30px] w-[30px] object-contain" />
        </div>

        <h1 className="mt-[32px] text-center text-[32px] font-bold leading-[32px] text-black">
          {isSubmitting ? 'Submitting Registration…' : isComplete ? <>Registration Submitted <br />Successfully!</> : 'Complete Registration'}
        </h1>

        <p className="max-w-[900px] text-[16px] font-normal leading-[21px] text-cool-gray 768:text-[18px] 768:leading-[22px]">
          {isSubmitting
            ? 'Saving your license, practice details and documents for verification.'
            : isComplete
              ? <>Your provider account has been created and is now <br />pending verification.</>
              : 'Your registration could not be submitted yet.'}
        </p>
      </header>

      <div className={`mt-[32px] flex min-h-[54px] w-full items-center rounded-[8px] border px-4 py-3 ${submitError ? 'border-red-200 bg-red-50' : 'border-pale-blue bg-ghost-blue'}`}>
        <p role={submitError ? 'alert' : 'status'} className={`mt-[3px] text-[13px] leading-[17px] 768:text-[14px] ${submitError ? 'text-red-700' : 'text-charcoal-gray'}`}>
          {submitError || (isComplete
            ? 'Our admin team will verify your medical credentials and documents. You will receive an email notification once your account is approved. You cannot start consultations until approved.'
            : 'Please wait while we securely save the registration details.')}
        </p>
      </div>

      {submitError && (
        <button
          type="button"
          onClick={submitRegistration}
          disabled={isSubmitting}
          className="mt-4 h-[40px] w-full cursor-pointer rounded-[4px] bg-biloxi-blue text-[14px] text-white disabled:opacity-60 1024:w-[300px]"
        >
          {isSubmitting ? 'Submitting…' : 'Retry Submission'}
        </button>
      )}

      {isComplete && (
        <section className="mt-[36px] w-full">
          <h2 className="text-[28px] font-bold leading-[34px] text-black 768:text-[32px] 768:leading-[38px]">Consent &amp; Declaration</h2>
          <div className="mt-[36px] flex flex-col gap-[14px] break-words text-[14px] leading-[18px] text-black 768:text-[16px] 768:leading-[19px]">
            <p>• Admin team will verify your medical license and credentials</p>
            <p>• Document authenticity check will be performed</p>
            <p>• You&apos;ll receive email notification about approval status</p>
            <p>• Once approved, you can complete your profile and start consultations</p>
          </div>
        </section>
      )}

      {isComplete && (
        <div className="mt-[28px] flex w-full flex-col gap-3 1024:flex-row 1024:gap-[30px]">
          <button type="button" onClick={handleSignIn} className="h-[40px] w-full min-w-0 cursor-pointer rounded-[4px] border border-blueberry-whip/20 bg-cloud-gray text-[14px] font-normal text-charcoal-gray 1024:flex-1">Go to Sign In</button>
          <button type="button" onClick={handleHome} className="h-[40px] w-full min-w-0 cursor-pointer rounded-[4px] bg-gradient-to-r from-liberty-green to-welsh-green text-[14px] font-normal text-white 1024:flex-1">Back to Home</button>
        </div>
      )}
    </div>
  )
}

export default DoctorSubmit
