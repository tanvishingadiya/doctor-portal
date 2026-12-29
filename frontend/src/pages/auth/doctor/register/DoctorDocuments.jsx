// ------------------------------ IMPORTS ------------------------------
import { Formik } from 'formik'
import { useLocation, useNavigate } from 'react-router-dom'
import DoctorLogoBox from '../../../../components/auth/doctor/DoctorLogoBox'
import RegistrationProgress from '../../../../components/auth/doctor/RegistrationProgress'
import UploadBox from '../../../../components/auth/doctor/UploadBox'
import { doctorDocumentsInitialValues } from '../../../../formik/initialValues/auth.initialvalues'
import { doctorDocumentsSchema } from '../../../../formik/validationSchema/auth.validation'

// ------------------------------ COMPONENT STATE ------------------------------
const DoctorDocuments = () => {
  const navigate = useNavigate()
  const location = useLocation()
  // Restore data collected in the previous registration steps.
  const previousFormData = location.state?.formData || {}

  // Store the selected file and mark its field touched so validation can respond.
  const handleFileChange = (name, file, setFieldValue, setFieldTouched) => {
    setFieldValue(name, file)
    setFieldTouched(name, true, false)
  }

  // Return to practice details with both earlier values and uploaded files intact.
  const handlePrevious = (documentsData) => {
    navigate('/auth/doctor-info', {
      state: { formData: { ...previousFormData, ...documentsData } },
    })
  }

  return (
    <div className="w-full">
      {/* ------------------------------ HEADER ------------------------------ */}
      <header className="flex flex-col items-center gap-2">
        <div className="relative top-[4px]">
          <DoctorLogoBox />
        </div>

        <h1 className="mt-[24px] text-center font-lato text-[32px] font-bold leading-[36px] text-black">
          Doctor Registration
        </h1>

        <p className="mt-[14px] text-center font-lato text-[18px] font-normal leading-[21px] text-cool-gray">
          Register as a licensed medical professional
        </p>
      </header>

      {/* ------------------------------ REGISTRATION PROGRESS ------------------------------ */}
      <div className="mt-3">
        <RegistrationProgress
          currentStep={4}
          totalSteps={5}
          percentage={80}
          textColor="!text-cool-gray"
        />
      </div>

      {/* ------------------------------ FORM INITIALIZATION ------------------------------ */}
      <Formik
        initialValues={{ ...doctorDocumentsInitialValues, ...previousFormData }}
        validationSchema={doctorDocumentsSchema}
        onSubmit={(values) => {
          const documentsData = { ...values }
          const registrationData = { ...previousFormData, ...documentsData }

          // Keep the complete registration payload for the consent step.
          navigate('/auth/doctor-consent', {
            state: { formData: registrationData },
          })
        }}
      >
        {({ values, errors, touched, setFieldValue, setFieldTouched, handleSubmit }) => (
          <form onSubmit={handleSubmit} noValidate className="mt-[36px] w-full">
            <h2 className="mb-[36px] font-lato text-[32px] font-bold leading-[32px] text-black">
              Practice Information
            </h2>

            {/* ------------------------------ FILE UPLOADS ------------------------------ */}
            <div className="flex w-full flex-col gap-[22px]">
              <UploadBox
                label="Medical License Document"
                required
                accept=".pdf,.png,.jpg,.jpeg"
                maxSize={5 * 1024 * 1024}
                file={values.medicalLicense}
                error={touched.medicalLicense && errors.medicalLicense}
                onChange={(event) =>
                  handleFileChange(
                    'medicalLicense',
                    event.currentTarget.files?.[0] || null,
                    setFieldValue,
                    setFieldTouched,
                  )
                }
              />

              <UploadBox
                label="Qualification Certificates"
                accept=".pdf,.png,.jpg,.jpeg"
                maxSize={5 * 1024 * 1024}
                file={values.qualification}
                error={touched.qualification && errors.qualification}
                onChange={(event) =>
                  handleFileChange(
                    'qualification',
                    event.currentTarget.files?.[0] || null,
                    setFieldValue,
                    setFieldTouched,
                  )
                }
              />

              <UploadBox
                label="Government ID"
                accept=".pdf,.png,.jpg,.jpeg"
                maxSize={5 * 1024 * 1024}
                file={values.governmentId}
                error={touched.governmentId && errors.governmentId}
                onChange={(event) =>
                  handleFileChange(
                    'governmentId',
                    event.currentTarget.files?.[0] || null,
                    setFieldValue,
                    setFieldTouched,
                  )
                }
              />
            </div>

            {/* ------------------------------ NAVIGATION BUTTONS ------------------------------ */}
            <div className="mt-[14px] flex w-full flex-col items-stretch gap-3 1024:flex-row 1024:items-center 1024:justify-between 1024:gap-6">
              <button
                type="button"
                onClick={() => handlePrevious(values)}
                className="h-[40px] w-full min-w-0 cursor-pointer rounded-[4px] border border-blueberry-whip/20 bg-cloud-gray/40 font-lato text-[14px] font-normal text-charcoal-gray 1024:w-[300px]"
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
      <div className="flex flex-wrap items-center justify-center gap-x-1 gap-y-1 pt-10">
        <p className="flex items-center gap-3 text-center font-lato text-[14px] font-normal leading-[21px] text-cool-gray 1024:text-[17px]">
          Already have an account ?
          <button
            type="button"
            onClick={() => navigate('/auth/doctor-signin')}
            className="cursor-pointer font-lato text-[14px] font-normal leading-[21px] text-azul 1024:text-[17px]"
          >
            Sign In here
          </button>
        </p>
      </div>
    </div>
  )
}

export default DoctorDocuments
