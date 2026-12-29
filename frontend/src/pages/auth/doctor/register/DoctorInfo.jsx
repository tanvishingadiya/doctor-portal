// ------------------------------ IMPORTS ------------------------------
import { ErrorMessage, Field, Formik } from 'formik'
import { useLocation, useNavigate } from 'react-router-dom'
import DoctorLogoBox from '../../../../components/auth/doctor/DoctorLogoBox'
import RegistrationProgress from '../../../../components/auth/doctor/RegistrationProgress'
import CountryStateFields from '../../../../components/auth/doctor/CountryStateFields'
import { doctorPracticeInitialValues } from '../../../../formik/initialValues/auth.initialvalues'
import { doctorPracticeSchema } from '../../../../formik/validationSchema/auth.validation'
import { doctorConsultationTypeOptions } from '../../../../data/doctor/registrationOptions'

const doctorInfoInputClassName =
  'w-full min-w-0 outline-none rounded-[9px] border border-overcast-concrete bg-transparent px-3 text-base text-sambucus placeholder:text-santas-grey focus:border-liberty-green 768:text-[14px] h-[54px]'

const doctorInfoLabelClassName =
  'mb-1.5 block text-sm font-semibold text-sambucus'

// ------------------------------ COMPONENT STATE ------------------------------
const DoctorInfo = () => {
  const navigate = useNavigate()
  const location = useLocation()
  // Keep the license and account values while the doctor completes practice details.
  const previousFormData = location.state?.formData || {}

  // Return to license details without discarding the practice values already entered.
  const handlePrevious = (practiceData) => {
    navigate('/auth/doctor-details', {
      state: { formData: { ...previousFormData, ...practiceData } },
    })
  }

  return (
    <div className="w-full ">
      {/* ------------------------------ HEADER ------------------------------ */}
      <header className="flex flex-col items-center gap-0">
        <div className="relative top-[4px]">
          <DoctorLogoBox />
        </div>

        <h1 className="mt-[42px] text-center font-lato text-[32px] font-bold leading-[26px] text-black">
          Doctor Registration
        </h1>

        <p className="mt-[30px] text-center font-lato text-[18px] font-normal leading-[16px] text-cool-gray">
          Register as a licensed medical professional
        </p>
      </header>

      {/* ------------------------------ REGISTRATION PROGRESS ------------------------------ */}
      <div className="mt-5">
        <RegistrationProgress
          currentStep={3}
          totalSteps={5}
          percentage={60}
          textColor="text-cool-gray"
        />
      </div>

      {/* ------------------------------ FORM INITIALIZATION ------------------------------ */}
      <Formik
        initialValues={{
          ...doctorPracticeInitialValues,
          ...previousFormData,
        }}
        validationSchema={doctorPracticeSchema}
        onSubmit={(values) => {
          const practiceData = { ...values }
          const registrationData = { ...previousFormData, ...practiceData }

          // Preserve all completed steps when moving to document uploads.
          navigate('/auth/doctor-documents', {
            state: { formData: registrationData },
          })
        }}
      >
        {({ values, errors, touched, handleChange, handleBlur, handleSubmit }) => (
          <form onSubmit={handleSubmit} noValidate className="mt-[36px] w-full">
            <h2 className="mt-[40px] mb-[36px] font-lato text-[32px] font-bold leading-[26px] text-black">
              Practice Information
            </h2>

      {/* ------------------------------ PRACTICE FIELDS ------------------------------ */}
      <div className="flex w-full flex-col gap-[22px]">
              <div>
                <label htmlFor="clinicName" className={doctorInfoLabelClassName}>
                    <span className="font-poppins text-[22px] font-medium">
                      Clinic / Hospital Name
                    </span>
                </label>
                <Field
                  id="clinicName"
                  name="clinicName"
                  placeholder="Enter clinic or hospital name"
                  className={doctorInfoInputClassName}
                />
                <ErrorMessage name="clinicName" component="p" className="mt-1 text-xs text-whero-red" />
              </div>

              <div className="flex flex-col gap-[22px] [&_label]:font-poppins [&_label]:text-[22px] [&_label]:font-medium [&_label]:text-sambucus">
                {/* The shared selector keeps state choices tied to the selected country. */}
                <CountryStateFields
                  countryLabel="Country of Practice"
                  stateLabel="State of Practice"
                />
              </div>

              <div>
                <label htmlFor="languages" className={doctorInfoLabelClassName}>
                    <>
                      <span className="font-poppins text-[22px] font-medium">
                        Languages Spoken
                      </span>
                      <span className="ml-1 font-poppins text-[22px] font-medium text-whero-red">*</span>
                    </>
                </label>
                <Field
                  id="languages"
                  name="languages"
                  placeholder="e.g., English, Hindi, Spanish"
                  className={doctorInfoInputClassName}
                />
                <ErrorMessage name="languages" component="p" className="mt-1 text-xs text-whero-red" />
              </div>

              {/* Options are stored in the doctor registration data module. */}
          <div>
                <label className="mb-[4px] block font-poppins text-[22px] font-medium leading-normal text-sambucus">
                  Consultation Types Enabled
                  <span className="ml-1 text-whero-red">*</span>
                </label>

                <div className="flex flex-col gap-3">
                  {doctorConsultationTypeOptions.map((option) => (
                    <label
                      key={option.value}
                      className="flex cursor-pointer items-center gap-3 font-lato text-[14px] text-black"
                    >
                      <input
                        type="radio"
                        name="consultationType"
                        value={option.value}
                        checked={values.consultationType === option.value}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        className="h-[18px] w-[18px] accent-biloxi-blue"
                      />
                      <span>{option.label}</span>
                    </label>
                  ))}
                </div>
                {touched.consultationType && errors.consultationType && (
                  <p className="mt-1 text-xs text-whero-red">{errors.consultationType}</p>
                )}
              </div>

              <div>
                <label htmlFor="consultationFee" className={doctorInfoLabelClassName}>
                    <>
                      <span className="font-poppins text-[22px] font-medium">
                        Consultation Fee (USD/INR)
                      </span>
                      <span className="ml-1 font-poppins text-[22px] font-medium text-whero-red">*</span>
                    </>
                </label>
                {/* Blur after a wheel event so scrolling does not change the fee. */}
                <Field
                  id="consultationFee"
                  type="number"
                  name="consultationFee"
                  placeholder="Enter fee amount"
                  onWheel={(event) => event.currentTarget.blur()}
                  className={doctorInfoInputClassName}
                />
                <ErrorMessage name="consultationFee" component="p" className="mt-1 text-xs text-whero-red" />
              </div>
            </div>

            {/* ------------------------------ NAVIGATION BUTTONS ------------------------------ */}
            {/* Base styles stack buttons on narrow screens; 1024px switches to a row. */}
            <div className="mt-5 flex w-full flex-col items-center justify-between gap-3 1024:flex-row 1024:gap-6">
              <button
                type="button"
                onClick={() => handlePrevious(values)}
                className="h-[40px] w-full min-w-0 cursor-pointer rounded-[4px] border border-blueberry-whip bg-cloud-gray font-lato text-[14px] font-normal text-charcoal-gray 1024:w-[300px]"
              >
                Previous
              </button>

              <button
                type="submit"
                className="h-[40px] w-full min-w-0 cursor-pointer rounded-[4px] bg-gradient-to-r from-liberty-green to-welsh-green font-lato text-[14px] font-normal text-white 1024:w-[300px]"
              >
                Next →
              </button>
            </div>
          </form>
        )}
      </Formik>

      {/* ------------------------------ FOOTER NAVIGATION ------------------------------ */}
      <div className="flex flex-wrap items-center justify-center gap-3 pb-2 pt-9">
        <p className="text-center font-lato text-[18px] font-normal leading-[22px] text-cool-gray">
          Already have an account ?
        </p>

        <button
          type="button"
          onClick={() => navigate('/auth/doctor-signin')}
          className="cursor-pointer font-lato text-[18px] font-medium leading-[22px] text-azul"
        >
          Sign In here
        </button>
      </div>
    </div>
  )
}

export default DoctorInfo
