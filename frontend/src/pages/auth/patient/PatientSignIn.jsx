// -------------------------------------------------------- All imports ----------------------------------------------------//
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ErrorMessage, Field, Form, Formik } from 'formik'
import patientIcon from '../../../assets/icons/auth/user_white.svg'
import eyeIcon from '../../../assets/icons/admin/eye.svg'
import closeEyeIcon from '../../../assets/icons/admin/close_eye.svg'
import Button from '../../../components/common/Button'
import GoBack from '../../../components/auth/doctor/GoBack'
import { patientSignInInitialValues } from '../../../formik/initialValues/auth.initialvalues'
import { patientPasswordLoginSchema, patientOtpLoginSchema } from '../../../formik/validationSchema/auth.validation'
import { useLogin } from '../../../services/auth/auth.queries'
import { authStore } from '../../../services/store/authStore'
import queryClient from '../../../services/providers/queryClient'

const PatientSignIn = () => {
  // -------------------------------------------------------- All States ----------------------------------------------------//
  const navigate = useNavigate()
  const loginMutation = useLogin()
  const [loginMethod, setLoginMethod] = useState('password')
  const [showPassword, setShowPassword] = useState(false)
  const isPassword = loginMethod === 'password'

  // -------------------------------------------------------- Handler Functions : form submit ----------------------------------------------------//

  const handleSubmit = async (values, { setSubmitting, setStatus }) => {
    setStatus(undefined)
    if (!isPassword) {
      setStatus('OTP sign-in is not available yet. Please use Password sign-in.')
      setSubmitting(false)
      return
    }

    try {
      const response = await loginMutation.mutateAsync({
        email: values.email.trim(),
        password: values.password,
      })
      if (!response?.token || !response?.data) throw new Error('The server returned an incomplete login response.')
      if (response.data.role_id !== 3) {
        setStatus('This account is not authorized for the Patient portal.')
        return
      }
      const session = authStore.setSession({ token: response.token, user: response.data })
      if (!session?.sessionId) throw new Error('Unable to initialize a secure session. Please try again.')
      queryClient.removeQueries({ queryKey: ['auth', 'session'] })
      navigate('/patient/dashboard', { replace: true })
    } catch (error) {
      setStatus(error.response?.data?.message || error.message || 'Unable to sign in. Please check your credentials and try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="w-full">
      {/* ----------------------------------------------- Header ----------------------------------------------- */}

      <header className="flex w-full flex-col items-center gap-3 768:gap-5.5">
        <div className="flex w-full flex-col items-center gap-5 768:gap-8">
          <div className="rounded-lg bg-azure-blue p-5">
            <img src={patientIcon} alt="Patient" className="size-15 object-contain" />
          </div>

          <h1 className="text-center font-lato text-2xl font-bold text-black 768:text-[32px]">
            Patient Sign In
          </h1>
        </div>

        <p className="text-center font-lato text-base font-normal text-cool-gray 768:text-lg">
          Access your medical records and consultations
        </p>
      </header>

      {/* ----------------------------------------------- Login Form ----------------------------------------------- */}

      {/* The schema changes with the tab, so hidden fields are never validated */}
      <Formik
        initialValues={patientSignInInitialValues}
        validationSchema={isPassword ? patientPasswordLoginSchema : patientOtpLoginSchema}
        onSubmit={handleSubmit}
      >
        {({ isSubmitting, setErrors, setTouched, status }) => {
          // Changes the tab and clears the old error messages
          const switchMethod = (method) => {
            setLoginMethod(method)
            setErrors({})
            setTouched({}, false)
          }

          return (
            <Form noValidate className="mt-5 flex w-full flex-col items-center gap-5 768:mt-7 768:gap-5.5">
              {/* ----------------------------------------------- Tabs + Fields + Button ----------------------------------------------- */}

              <div className="flex w-full flex-col items-center gap-5 768:gap-7.5">
                <div className="flex w-4/5 overflow-hidden rounded-2xl 768:w-[32%] 768:rounded-[20px]">
                  <button
                    type="button"
                    onClick={() => switchMethod('password')}
                    className={`flex flex-1 items-center justify-center py-3 font-lato text-base font-bold 768:py-5 768:text-xl ${isPassword ? 'bg-cobalt-blue text-white' : 'bg-white/40 text-charcoal-gray'}`}
                  >
                    Password
                  </button>

                  <button
                    type="button"
                    onClick={() => switchMethod('otp')}
                    className={`flex flex-1 items-center justify-center py-3 font-lato text-base font-medium 768:py-5 768:text-xl ${!isPassword ? 'bg-cobalt-blue text-white' : 'bg-white/40 text-charcoal-gray'}`}
                  >
                    OTP
                  </button>
                </div>

                <div className="flex w-full flex-col gap-4 768:gap-5.5">
                  <div className="w-full">
                    <label
                      htmlFor="email"
                      className="mb-1 block font-poppins text-base font-medium text-charcoal-gray 768:text-[22px]"
                    >
                      Email
                    </label>
                    <Field
                      id="email"
                      name="email"
                      type="email"
                      placeholder="write your email"
                      className="w-full rounded-[10px] border border-overcast-concrete bg-white/30 px-3 py-3 font-lato text-base font-medium text-charcoal-gray outline-none placeholder:text-santas-grey focus:border-azul 768:py-3.75 768:text-lg"
                    />
                    <ErrorMessage
                      name="email"
                      component="p"
                      className="mt-1 font-lato text-sm text-red-500"
                    />
                  </div>

                  {/* Password field: Password tab only */}
                  {isPassword && (
                    <div className="w-full">
                      <label
                        htmlFor="password"
                        className="mb-1 block font-poppins text-base font-medium text-charcoal-gray 768:text-[22px]"
                      >
                        Password
                      </label>

                      <div className="relative w-full">
                        {/* The [&::-ms-...] classes hide the extra eye that Microsoft Edge adds */}
                        <Field
                          id="password"
                          name="password"
                          type={showPassword ? 'text' : 'password'}
                          placeholder="write your password"
                          className="w-full rounded-[10px] border border-overcast-concrete bg-white/30 px-3 py-3 pr-12 font-lato text-base font-medium text-charcoal-gray outline-none placeholder:text-santas-grey focus:border-azul 768:py-3.75 768:text-lg [&::-ms-reveal]:hidden [&::-ms-clear]:hidden"
                        />

                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          className="absolute right-4.25 top-1/2 -translate-y-1/2"
                        >
                          <img
                            src={showPassword ? closeEyeIcon : eyeIcon}
                            alt=""
                            className="size-5 object-contain"
                          />
                        </button>
                      </div>

                      <ErrorMessage
                        name="password"
                        component="p"
                        className="mt-1 font-lato text-sm text-red-500"
                      />
                    </div>
                  )}

                  {status && <p role="alert" className="w-full text-center font-lato text-sm text-red-600">{status}</p>}
                  <Button
                    type="submit"
                    variant="unstyled"
                    size="unstyled"
                    disabled={isSubmitting}
                    className="w-full rounded-[15px] bg-linear-to-r from-cornflower-blue to-light-cornflower py-3 font-poppins text-xl font-normal text-white shadow-formBtn disabled:opacity-60 768:py-3.75 768:text-[25px]"
                  >
                    {isPassword ? 'Sign In' : 'Send OTP'}
                  </Button>
                </div>
              </div>

              {/* ----------------------------------------------- Links ----------------------------------------------- */}

              <div className="flex w-full flex-col items-center gap-3 768:gap-4.5">
                <Link
                  to="/auth/patient-forgot-password"
                  className="text-center font-lato text-base font-medium text-azul hover:underline 768:text-lg"
                >
                  Forgot Password ?
                </Link>

                <p className="text-center font-lato text-base text-cool-gray 768:text-lg">
                  Don’t have an account ?{' '}
                  <Link to="/auth/patient-register" className="text-azul hover:underline">
                    Register here
                  </Link>
                </p>

                <GoBack label="Back to role selection" className="justify-center text-cool-gray" />
              </div>
            </Form>
          )
        }}
      </Formik>
    </div>
  )
}

export default PatientSignIn

