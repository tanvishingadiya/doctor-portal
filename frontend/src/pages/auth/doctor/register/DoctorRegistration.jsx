// ------------------------------ IMPORTS ------------------------------
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ErrorMessage, Field, Formik, Form } from 'formik'
import { useState } from 'react'
import { useRegister } from '../../../../services/auth/auth.queries'
import { doctorAccountSchema } from '../../../../formik/validationSchema/auth.validation'
import { doctorAccountInitialValues } from '../../../../formik/initialValues/auth.initialvalues'
import DoctorLogoBox from '../../../../components/auth/doctor/DoctorLogoBox'
import RegistrationProgress from '../../../../components/auth/doctor/RegistrationProgress'
import FormButton from '../../../../components/auth/doctor/FormButton'
import BackToRoleSelection from '../../../../components/auth/doctor/BackToRoleSelection'
import FieldError from '../../../../components/auth/doctor/FieldError'
import eyeIcon from '../../../../assets/icons/admin/eye.svg'
import closeEyeIcon from '../../../../assets/icons/admin/close_eye.svg'

// ------------------------------ COMPONENT STATE ------------------------------
const
  
  DoctorRegistration = () => {
  const navigate = useNavigate()
  const location = useLocation()
  // Keep values from a previous visit so the form can be resumed.
  const previousFormData = location.state?.formData || {}
  const registerMutation = useRegister()
  // Each password field has its own visibility control.
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

    const inputClassName =
      'h-[54px] w-full min-w-0 max-w-[1138px] rounded-[10px] border border-overcast-concrete bg-transparent px-3 font-lato text-base text-sambucus outline-none placeholder:text-[18px] placeholder:text-santas-grey focus:border-liberty-green 768:text-[14px]'
  const labelClassName =
    'mb-1.5 block font-poppins text-base font-medium text-sambucus 768:text-[22px] 768:leading-[33px]'

  return (
    <main className="flex w-full item-center justify-center px-0 pt-0 pb-8">
      <section className="h-full w-full shrink-0 rounded-[12px] bg-transparent p-0">
        <div className="w-full px-0">
          {/* ------------------------------ HEADER ------------------------------ */}
          <header className="flex flex-col items-center gap-5">
            <DoctorLogoBox />

            <h1 className="mt-[7px] text-center font-lato text-[32px] font-bold leading-[45px]">
              Doctor Registration
            </h1>

            <p className="text-center font-lato text-[18px] font-normal leading-[22px] text-cool-gray">
              Register as a licensed medical professional
            </p>
          </header>

          {/* ------------------------------ REGISTRATION PROGRESS ------------------------------ */}
          <div className="mt-[30px] w-full">
            <RegistrationProgress
              currentStep={1}
              totalSteps={5}
              percentage={20}
              textColor="!text-cool-gray"
            />
          </div>

          {/* ------------------------------ FORM INITIALIZATION ------------------------------ */}
          <Formik
            initialValues={{
              ...doctorAccountInitialValues,
              ...previousFormData,
            }}
            enableReinitialize
            validationSchema={doctorAccountSchema}
            onSubmit={async (values, { setStatus }) => {
              setStatus(undefined)
              try {
                const response = await registerMutation.mutateAsync({
                  first_name: values.firstName.trim(),
                  last_name: values.lastName.trim(),
                  phone: values.phone.replace(/\D/g, ''),
                  email: values.email.trim(),
                  password: values.password,
                  confirm_password: values.confirmPassword,
                  role_id: 2,
                })

                if (!response?.success) {
                  throw new Error(response?.message || 'Registration could not be completed.')
                }

                navigate('/auth/doctor-verify', {
                  state: {
                    email: response.data?.email || values.email.trim(),
                    emailVerificationEmailSent: response.emailVerificationEmailSent,
                    formData: {
                      firstName: values.firstName.trim(),
                      lastName: values.lastName.trim(),
                      phone: values.phone.replace(/\D/g, ''),
                      email: response.data?.email || values.email.trim(),
                      // Keep the password only in in-memory route state so the
                      // final onboarding step can authenticate before saving.
                      password: values.password,
                    },
                  },
                })
              } catch (error) {
                const validationMessage = error.response?.data?.errors
                  ?.map(({ message }) => message)
                  .filter(Boolean)
                  .join(' ')
                setStatus(
                  validationMessage || error.response?.data?.message || error.message ||
                    'Unable to create your account. Please try again.',
                )
              }
            }}
          >
            {({ isSubmitting, status }) => (
              <Form noValidate className="mt-[30px] w-full">
                {/* ------------------------------ FORM FIELDS ------------------------------ */}
                <h2 className="mb-[36px] font-lato text-[32px] font-bold leading-[38px]">
                  Account Information
                </h2>

                <div className="flex w-full flex-col gap-[30px]">
                  <div className="w-full">
                    <label htmlFor="firstName" className={labelClassName}>
                      First Name <span className="ml-1 text-whero-red">*</span>
                    </label>
                    <Field
                      id="firstName"
                      name="firstName"
                      type="text"
                      placeholder="Enter first name"
                      className={inputClassName}
                    />
                    <ErrorMessage name="firstName" component={FieldError} />
                  </div>

                  <div className="w-full">
                    <label htmlFor="lastName" className={labelClassName}>
                      Last Name <span className="ml-1 text-whero-red">*</span>
                    </label>
                    <Field
                      id="lastName"
                      name="lastName"
                      type="text"
                      placeholder="Enter last name"
                      className={inputClassName}
                    />
                    <ErrorMessage name="lastName" component={FieldError} />
                  </div>

                  <div className="w-full">
                    <label htmlFor="phone" className={labelClassName}>
                      Phone Number <span className="ml-1 text-whero-red">*</span>
                    </label>
                    <Field
                      id="phone"
                      type="tel"
                      name="phone"
                      placeholder="Enter phone number"
                      className={inputClassName}
                    />
                    <ErrorMessage name="phone" component={FieldError} />
                  </div>

                  <div className="w-full">
                    <label htmlFor="email" className={labelClassName}>
                      Email Address <span className="ml-1 text-whero-red">*</span>
                    </label>
                    <Field
                      id="email"
                      type="email"
                      name="email"
                      placeholder="Enter email"
                      className={inputClassName}
                    />
                    <ErrorMessage name="email" component={FieldError} />
                  </div>

                  <div className="w-full">
                    <label htmlFor="password" className={labelClassName}>
                      Password <span className="ml-1 text-whero-red">*</span>
                    </label>
                    <div className="relative w-full">
                      <Field
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        name="password"
                        placeholder="Create password"
                        className={`${inputClassName} pr-12`}
                      />
                      {/* The changing label announces the available action to screen readers. */}
                      <button
                        type="button"
                        onClick={() => setShowPassword((shown) => !shown)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        aria-pressed={showPassword}
                        className="absolute right-3 top-1/2 flex -translate-y-1/2 cursor-pointer items-center justify-center text-cool-gray transition-colors hover:text-sambucus"
                      >
                        <img
                          src={showPassword ? closeEyeIcon : eyeIcon}
                          alt=""
                          className="h-5 w-5 object-contain"
                        />
                      </button>
                    </div>
                    <ErrorMessage name="password" component={FieldError} />
                  </div>

                  <div className="w-full">
                    <label htmlFor="confirmPassword" className={labelClassName}>
                      Confirm Password <span className="ml-1 text-whero-red">*</span>
                    </label>
                    <div className="relative w-full">
                      <Field
                        id="confirmPassword"
                        type={showConfirmPassword ? 'text' : 'password'}
                        name="confirmPassword"
                        placeholder="Confirm password"
                        className={`${inputClassName} pr-12`}
                      />
                      {/* This separate toggle leaves the password field's visibility unchanged. */}
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword((shown) => !shown)}
                        aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                        aria-pressed={showConfirmPassword}
                        className="absolute right-3 top-1/2 flex -translate-y-1/2 cursor-pointer items-center justify-center text-cool-gray transition-colors hover:text-sambucus"
                      >
                        <img
                          src={showConfirmPassword ? closeEyeIcon : eyeIcon}
                          alt=""
                          className="h-5 w-5 object-contain"
                        />
                      </button>
                    </div>
                    <ErrorMessage name="confirmPassword" component={FieldError} />
                  </div>
                </div>

                {status && <p role="alert" className="mt-3 text-sm text-whero-red">{status}</p>}

                {/* ------------------------------ FORM SUBMISSION ------------------------------ */}
                <div className="mt-[30px] w-full">
                  <FormButton
                    type="submit"
                    disabled={isSubmitting}
                    className="cursor-pointer font-lato !bg-welsh-onion !text-xl hover:!bg-nordic-grass-green"
                  >
                    {isSubmitting ? 'Creating account...' : 'Create Account & Verify Email'}
                  </FormButton>
                </div>
              </Form>
            )}
          </Formik>

          {/* ------------------------------ FOOTER NAVIGATION ------------------------------ */}
          <div className="flex flex-col items-center gap-3 pb-2 pt-4">
            <BackToRoleSelection
              onClick={() => navigate('/auth')}
              className="cursor-pointer"
            />

            <p className="mt-[4px] flex flex-wrap items-center justify-center gap-[10px] font-lato text-[18px] font-normal leading-[22px] text-cool-gray">
              <span>Already have an account ?</span>

              <Link
                to="/auth/doctor-signin"
                className="cursor-pointer p-0 font-lato text-[18px] font-normal leading-[22px] text-royal-blue hover:text-deep-blue"
              >
                Sign In here
              </Link>
            </p>
          </div>

        </div>
      </section>
    </main>
  )
}

export default DoctorRegistration
