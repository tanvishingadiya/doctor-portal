// ------------------------------ IMPORTS ------------------------------
import { Formik, Form } from 'formik'
import { useLocation, useNavigate } from 'react-router-dom'
import DoctorLogoBox from '../../../../components/auth/doctor/DoctorLogoBox'
import RegistrationProgress from '../../../../components/auth/doctor/RegistrationProgress'
import { doctorConsentSchema } from '../../../../formik/validationSchema/auth.validation'
import { doctorConsentOptions } from '../../../../data/doctor/registrationOptions'

// ------------------------------ COMPONENT STATE ------------------------------
const DoctorConsent = () => {
  const navigate = useNavigate()
  const location = useLocation()
  // Keep the registration data from all previous steps.
  const previousFormData = location.state?.formData || {}

  return (
    <div className="w-full min-w-0">

      {/* ------------------------------ HEADER ------------------------------ */}
      <header className="flex flex-col items-center gap-2">
        <DoctorLogoBox />

        <h1 className="mt-[24px] text-center font-lato text-[32px] font-bold leading-[36px] text-black">
          Doctor Registration
        </h1>

        <p className="mt-[14px] text-center font-lato text-[18px] font-normal leading-[22px] text-cool-gray">
          Register as a licensed medical professional
        </p>
      </header>

      {/* ------------------------------ REGISTRATION PROGRESS ------------------------------ */}
      <div className="mt-3">
        <RegistrationProgress
          currentStep={5}
          totalSteps={5}
          percentage={100}
          textColor="text-cool-gray"
        />
      </div>

      {/* ------------------------------ FORM INITIALIZATION ------------------------------ */}
      <Formik
        initialValues={{
          licensedProfessional: false,
          informationAccurate: false,
          terms: false,
          guidelines: false,
          privacy: false,
          ...previousFormData,
        }}
        validationSchema={doctorConsentSchema}
        onSubmit={(consentValues) => {
          const registrationData = { ...previousFormData, ...consentValues }

          // Submit the complete registration data after consent validation passes.
          navigate('/auth/doctor-submit', {
            state: { formData: registrationData },
          })
        }}
      >
        {({ values, errors, touched, setFieldValue, setFieldTouched }) => (
          <Form noValidate className="mt-3 w-full min-w-0">

            {/* ------------------------------ CONSENT OPTIONS ------------------------------ */}
            {/* The imported list keeps consent wording separate from this page. */}
            <h2 className="mb-[42px] font-lato text-[32px] font-bold leading-[32px] text-black">
              Consent &amp; Declaration
            </h2>

            <div className="mt-[5px] flex min-w-0 flex-col gap-[14px] text-[16px] text-black">
              {doctorConsentOptions.map((option) => {
                const selected = values[option.name]
                return (
                  <button
                    key={option.name}
                    type="button"
                    onClick={() => {
                      setFieldValue(option.name, !selected)
                      setFieldTouched(option.name, true, false)
                    }}
                    aria-pressed={selected}
                    className="flex w-full min-w-0 cursor-pointer items-start gap-2 border-0 bg-transparent p-0 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-royal-blue 1024:gap-[10px]"
                  >
                    <span
                      className={`mt-[3px] flex h-[16px] w-[16px] shrink-0 items-center justify-center rounded-[3px] border-[2px] ${
                        selected
                          ? 'border-liberty-green bg-liberty-green'
                          : 'border-blueberry-whip bg-lilac-murmur'
                      }`}
                      aria-hidden="true"
                    >
                      {selected && (
                        <span className="h-[5px] w-[9px] -translate-y-[1px] rotate-[-45deg] border-b-2 border-l-2 border-white" />
                      )}
                    </span>
                    <span className="min-w-0 break-words font-lato text-[16px] font-normal leading-[22px] text-black">
                      {option.text}
                    </span>
                  </button>
                )
              })}
            </div>

            {/* Show validation feedback after the user interacts with consent fields. */}
            {Object.keys(errors).some((name) => touched[name]) && (
              <p className="mt-2 font-lato text-[13px] text-whero-red" role="alert">
                Please check all 5 conditions.
              </p>
            )}

            <div className="mt-[22px] flex min-h-[54px] w-full min-w-0 items-center rounded-[8px] border border-pale-blue bg-ghost-blue/40 px-4 py-2 768:px-10">
              <p className="w-full min-w-0 break-words font-lato text-[14px] font-medium leading-[14px] text-black">
                <span className="text-deep-blue">Note:</span>{' '}
                Your account will be set to "Pending Verification" after submission.
                Our admin team will verify your credentials and documents. You will
                receive a notification once your account is approved. You cannot start
                consultations until approved.
              </p>
            </div>

            {/* ------------------------------ NAVIGATION BUTTONS ------------------------------ */}
            <button
              type="submit"
              className="mt-[22px] flex h-[60px] w-full max-w-[1131px] cursor-pointer items-center justify-center rounded-[15px] bg-gradient-to-r from-liberty-green to-welsh-green font-lato text-[25px] font-normal text-white shadow-md"
            >
              Submit for Verification
            </button>

            <button
              type="button"
              onClick={() =>
                navigate('/auth/doctor-documents', {
                  state: { formData: { ...previousFormData, ...values } },
                })
              }
              className="mt-3 h-[40px] w-full cursor-pointer rounded-[4px] border border-blueberry-whip/20 bg-cloud-gray/40 font-lato text-[14px] font-normal text-charcoal-gray 1024:w-[300px]"
            >
              Previous
            </button>
          </Form>
        )}
      </Formik>

      {/* ------------------------------ FOOTER NAVIGATION ------------------------------ */}
      <div className="flex flex-wrap items-center justify-center gap-3 pt-8">
        <p className="text-center font-lato text-[18px] font-normal leading-[22px] text-cool-gray">
          Already have an account?
        </p>
        <button
          type="button"
          onClick={() => navigate('/auth/doctor-signin')}
          className="cursor-pointer font-lato text-[18px] font-normal leading-[22px] text-azul"
        >
          Sign In here
        </button>
      </div>
    </div>
  )
}

export default DoctorConsent
