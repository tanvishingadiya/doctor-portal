// ------------------------------ IMPORTS ------------------------------
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { ErrorMessage, Field, Formik } from 'formik'
import DoctorLogoBox from '../../../../components/auth/doctor/DoctorLogoBox'
import RegistrationProgress from '../../../../components/auth/doctor/RegistrationProgress'
import CountryStateFields from '../../../../components/auth/doctor/CountryStateFields'
import { doctorDetailsSchema } from '../../../../formik/validationSchema/auth.validation'
import { doctorDetailsInitialValues } from '../../../../formik/initialValues/auth.initialvalues'
import { doctorLicenseDateFields } from '../../../../data/doctor/registrationOptions'

const doctorDetailsInputStyle = {
  width: '100%',
  maxWidth: '1140px',
  height: '54px',
  fontSize: '22px',
  borderRadius: '10px',
  borderWidth: '1px',
  transform: 'rotate(0deg)',
  opacity: 1,
}

const doctorDetailsPlaceholderInputStyle = {
  ...doctorDetailsInputStyle,
  fontSize: '18px',
  fontWeight: 500,
}

const doctorDetailsInputClassName =
  'w-full min-w-0 outline-none rounded-[9px] border border-overcast-concrete bg-transparent px-3 text-base text-sambucus placeholder:text-santas-grey focus:border-liberty-green 768:text-[14px] h-[42px]'

const doctorDetailsLabelClassName =
  'mb-1.5 block font-poppins text-[22px] font-medium leading-[22px] tracking-normal text-sambucus'

const renderRequiredLabel = (label) => (
  <>
    <span>{label}</span>
    <span className="ml-1 text-whero-red">*</span>
  </>
)

// ------------------------------ COMPONENT STATE ------------------------------
const DoctorDetails = () => {
  const navigate = useNavigate()
  const location = useLocation()

  // Carry values from earlier steps into this step.
  const previousFormData = location.state?.formData || {}

  // Merge license details with the existing registration data before continuing.
  const handleSubmit = async (values) => {
    const registrationData = {
      ...previousFormData,
      ...values,
      licenseCountry: values.country,
      licenseState: values.state,
    }

    navigate('/auth/doctor-info', {
      state: { formData: registrationData },
    })
  }

  return (
    <div className="w-full">
      {/* ------------------------------ HEADER ------------------------------ */}
      <header className="flex flex-col items-center gap-3">
        <div className="mt-[4px]">
          <DoctorLogoBox />
        </div>

        <h1
          className="mt-[28px] text-center font-lato text-[32px] font-bold leading-[26px] text-black"
        >
          Doctor Registration
        </h1>

        <p
          className="mt-[18px] text-center font-lato text-[18px] font-normal leading-[16px] text-cool-gray"
        >
          Register as a licensed medical professional
        </p>
      </header>

      {/* ------------------------------ REGISTRATION PROGRESS ------------------------------ */}
      <div className="mt-[12px]">
        <RegistrationProgress
          currentStep={2}
          totalSteps={5}
          percentage={40}
          textColor="text-cool-gray"
        />
      </div>

      {/* ------------------------------ FORM INITIALIZATION ------------------------------ */}
      <Formik
        initialValues={{
          ...doctorDetailsInitialValues,
          ...previousFormData,
        }}
        validationSchema={doctorDetailsSchema}
        onSubmit={handleSubmit}
      >
        {({ values, handleSubmit, isSubmitting }) => (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="mt-5 w-full"
          >
            {/* ------------------------------ FORM FIELDS ------------------------------ */}
            <h2
              className="mt-[36px] mb-[44px] font-lato text-[32px] font-bold leading-[26px] text-black"
            >
              Professional Details
            </h2>

            <div className="flex w-full flex-col gap-3">
              {/* Validation errors remain next to the field that needs attention. */}
              <div>
                <label htmlFor="licenseNumber" className={doctorDetailsLabelClassName}>
                  {renderRequiredLabel('Medical License Number')}
                </label>
                <Field
                  id="licenseNumber"
                  name="licenseNumber"
                  placeholder="Enter license number"
                  className={doctorDetailsInputClassName}
                  style={doctorDetailsPlaceholderInputStyle}
                />
                <ErrorMessage name="licenseNumber" component="p" className="mt-1 text-xs text-whero-red" />
              </div>

              <div className="mt-[10px]">
                <label htmlFor="issuingAuthority" className={doctorDetailsLabelClassName}>
                  {renderRequiredLabel('Issuing Authority')}
                </label>
                <Field
                  id="issuingAuthority"
                  name="issuingAuthority"
                  placeholder="State Medical Council / Medical Board"
                  className={doctorDetailsInputClassName}
                  style={doctorDetailsPlaceholderInputStyle}
                />
                <ErrorMessage name="issuingAuthority" component="p" className="mt-1 text-xs text-whero-red" />
              </div>

              {/* The shared selector keeps country and state values linked. */}
              <div className="mt-[10px] flex flex-col gap-[22px]">
                <CountryStateFields
                  countryLabel="Country of License"
                  stateLabel="State of License"
                />
              </div>

              {/* Each configured date field uses the same label and validation pattern. */}
              {doctorLicenseDateFields.map(({ label, name }) => (
                <div key={name} className="mt-[10px]">
                  <label htmlFor={name} className={`${doctorDetailsLabelClassName} translate-x-[4px]`}>
                    {renderRequiredLabel(label)}
                  </label>
                  <Field
                    id={name}
                    type="date"
                    name={name}
                    className={doctorDetailsInputClassName}
                    style={{
                      ...doctorDetailsPlaceholderInputStyle,
                      color: 'var(--color-rainy-grey)',
                    }}
                  />
                  <ErrorMessage name={name} component="p" className="mt-1 text-xs text-whero-red" />
                </div>
              ))}
            </div>

            {/* ------------------------------ NAVIGATION BUTTONS ------------------------------ */}
            <div className="mt-[30px] flex w-full flex-col items-center justify-between gap-3 1024:flex-row 1024:gap-6">
              <button
                type="button"
                onClick={() =>
                  navigate('/auth/doctor-verify', {
                    state: { formData: { ...previousFormData, ...values } },
                  })
                }
                className="h-[40px] w-full min-w-0 cursor-pointer rounded-[4px] border border-blueberry-whip bg-cloud-gray text-[14px] font-normal text-charcoal-gray 1024:w-[300px] font-lato"
              >
                Previous
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="h-[40px] w-full min-w-0 cursor-pointer rounded-[4px] bg-gradient-to-r from-liberty-green to-welsh-green text-[14px] font-normal text-white disabled:cursor-not-allowed disabled:opacity-50 1024:w-[300px] font-lato"
              >
                {isSubmitting ? 'Processing...' : 'Next →'}
              </button>
            </div>
          </form>
        )}
      </Formik>

      {/* ------------------------------ FOOTER NAVIGATION ------------------------------ */}
      <div className="flex flex-col items-center gap-3 pb-2 pt-[30px]">
        <p
          className="flex flex-wrap items-center justify-center gap-3 text-center font-lato text-[18px] font-normal leading-[22px] text-cool-gray"
        >
          <span>Already have an account?</span>

          <Link
            to="/auth/doctor-signin"
            className="cursor-pointer p-0 font-lato text-[18px] font-normal leading-[22px] text-azul"
          >
            Sign In here
          </Link>
        </p>
      </div>
    </div>
  )
}

export default DoctorDetails
