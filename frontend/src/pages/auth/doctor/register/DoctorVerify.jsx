// ------------------------------ IMPORTS ------------------------------
import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Formik } from 'formik'
import VerificationBox from '../../../../components/auth/doctor/VerificationBox'
import { patientVerificationInitialValues } from '../../../../formik/initialValues/auth.initialvalues'
import { patientVerificationSchema } from '../../../../formik/validationSchema/auth.validation'
import { useVerifyEmail, useResendVerification } from '../../../../services/auth/auth.queries'

// ------------------------------ COMPONENT STATE ------------------------------
const DoctorVerify = () => {
  const navigate = useNavigate()
  const location = useLocation()
  // Preserve registration values if the user goes back to the first step.
  const formData = location.state?.formData || {}
  const email = location.state?.email || formData.email || ''
  const emailDeliveryUnavailable = location.state?.emailVerificationEmailSent === false
  const verifyMutation = useVerifyEmail()
  const resendMutation = useResendVerification()
  const [remainingTime, setRemainingTime] = useState(60)
  const [verificationError, setVerificationError] = useState('')

  // ------------------------------ TIMER AND OTP LOGIC ------------------------------
  // Tick once per second and stop scheduling updates when the countdown ends.
  useEffect(() => {
    if (remainingTime <= 0) return undefined

    const timeoutId = window.setTimeout(() => {
      setRemainingTime((time) => Math.max(0, time - 1))
    }, 1000)

    return () => window.clearTimeout(timeoutId)
  }, [remainingTime])

  // ------------------------------ VERIFICATION STATUS ------------------------------
  // Do not claim success until an OTP verification service is available.
  const handleVerify = async (values) => {
    setVerificationError('')
    try {
      const response = await verifyMutation.mutateAsync({
        email,
        otp: values.otp.join(''),
      })
      if (!response?.success) {
        throw new Error(response?.message || 'Email verification could not be completed.')
      }
      navigate('/auth/doctor-details', { state: { formData } })
    } catch (error) {
      const validationMessage = error.response?.data?.errors
        ?.map(({ message }) => message)
        .filter(Boolean)
        .join(' ')
      setVerificationError(
        validationMessage || error.response?.data?.message || error.message ||
          'Unable to verify this code. Please try again.',
      )
    }
  }

  const handleResend = async () => {
    setVerificationError('')
    try {
      const response = await resendMutation.mutateAsync({ email })
      if (!response?.success) {
        throw new Error(response?.message || 'A new verification email could not be requested.')
      }
      setRemainingTime(60)
    } catch (error) {
      setVerificationError(
        error.response?.data?.message || error.message ||
          'Unable to request another verification email. Please try again.',
      )
    }
  }

  return (
    <div className="w-full min-w-0">
      {/* ------------------------------ FORM INITIALIZATION ------------------------------ */}
      <Formik
        initialValues={patientVerificationInitialValues}
        validationSchema={patientVerificationSchema}
        onSubmit={handleVerify}
      >
        {({ values, setFieldValue, errors, touched, submitForm, isSubmitting }) => {
          // Guard the displayed value and keep the form value as a six-slot array.
          const otp = Array.isArray(values.otp) ? values.otp : []

          // ------------------------------ OTP INPUT AND VALIDATION ------------------------------
          // The back action keeps registration data available for the earlier steps.
          return (
            <VerificationBox
              length={6}
              title="Verify Your Email"
              description={emailDeliveryUnavailable
                ? 'Your account was created, but the verification email could not be sent. Request another email below.'
                : `Enter the 6-digit verification code sent to ${email || 'your email address'}.`}
              value={otp.join('')}
              onChange={(nextOtp) => {
                // Discard non-digits and extra input before updating Formik.
                const digits = String(nextOtp).replace(/\D/g, '').slice(0, 6)
                setVerificationError('')
                setFieldValue(
                  'otp',
                  Array.from({ length: 6 }, (_, index) => digits[index] || ''),
                )
              }}
              onVerify={() => {
                if (email && otp.length === 6 && otp.every((digit) => digit !== '')) {
                  submitForm()
                } else if (!email) {
                  setVerificationError('Registration details are missing. Return to registration and try again.')
                }
              }}
              error={
                verificationError || (touched.otp ? errors.otp : undefined)
              }
              loading={isSubmitting}
              remainingTime={remainingTime}
              onResend={email ? handleResend : undefined}
              resendLoading={resendMutation.isPending}
              onBack={() =>
                navigate('/auth/doctor-register', {
                  state: { formData },
                })
              }
              className="[&>button:not(:disabled)]:cursor-pointer max-[380px]:[&_fieldset>div]:gap-[2px] max-[380px]:[&_fieldset>div>input]:h-[36px] max-[380px]:[&_fieldset>div>input]:w-[36px]"
            />
          )
        }}
      </Formik>
    </div>
  )
}

export default DoctorVerify
