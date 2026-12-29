// -------------------------------------------------------- All imports ----------------------------------------------------//
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ErrorMessage, Field, Form, Formik } from 'formik'
import eyeIcon from '../../../assets/icons/admin/eye.svg'
import closeEyeIcon from '../../../assets/icons/admin/close_eye.svg'
import DoctorLogoBox from '../../../components/auth/doctor/DoctorLogoBox'
import Button from '../../../components/common/Button'
import BackToRoleSelection from '../../../components/auth/doctor/BackToRoleSelection'
import { doctorSignInInitialValues } from '../../../formik/initialValues/auth.initialvalues'
import { doctorLoginSchema } from '../../../formik/validationSchema/auth.validation'
import { useLogin } from '../../../services/auth/auth.queries'
import { authStore } from '../../../services/store/authStore'
import queryClient from '../../../services/providers/queryClient'

const DOCTOR_ROLE_ID = 2

const DoctorSignIn = () => {
  // -------------------------------------------------------- All Hooks ----------------------------------------------------//
  const navigate = useNavigate()
  const loginMutation = useLogin()

  // -------------------------------------------------------- All States ----------------------------------------------------//
  const [showPassword, setShowPassword] = useState(false)

  // -------------------------------------------------------- Handler Functions : form submit ----------------------------------------------------//

  const handleSubmit = async (values, { setSubmitting, setStatus }) => {
    setStatus(undefined)
    try {
      const response = await loginMutation.mutateAsync({
        email: values.email.trim(),
        password: values.password,
      })

      if (!response?.token || !response?.data) {
        throw new Error('The server returned an incomplete login response.')
      }

      if (response.data.role_id !== DOCTOR_ROLE_ID) {
        setStatus('This account is not authorized for the Doctor portal.')
        return
      }

      const session = authStore.setSession({
        token: response.token,
        user: response.data,
      })
      if (!session?.sessionId) {
        throw new Error('Unable to initialize a secure session. Please try again.')
      }

      queryClient.removeQueries({ queryKey: ['auth', 'session'] })
      navigate('/doctor/dashboard', { replace: true })
    } catch (error) {
      setStatus(
        error.response?.data?.message ||
          error.message ||
          'Unable to sign in. Please check your credentials and try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="w-full">
      {/* ----------------------------------------------- Header ----------------------------------------------- */}

      <header className="flex w-full flex-col items-center gap-3 768:gap-5.5">
        <div className="flex w-full flex-col items-center gap-5 768:gap-8">
          <DoctorLogoBox />

          <h1 className="text-center font-lato text-2xl font-bold text-black 768:text-[32px]">
            Doctor Sign In
          </h1>
        </div>

        <p className="text-center font-lato text-base text-cool-gray 768:text-lg">
          Access your provider dashboard and consultations
        </p>
      </header>

      {/* ----------------------------------------------- Sign In Form ----------------------------------------------- */}

      <Formik
        initialValues={doctorSignInInitialValues}
        validationSchema={doctorLoginSchema}
        onSubmit={handleSubmit}
      >
        {({ isSubmitting, status }) => (
          <Form noValidate className="mt-5 flex w-full flex-col gap-4 768:mt-7 768:gap-5.5">
            {/* ----------------------------------------------- Fields + Button ----------------------------------------------- */}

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
                  placeholder="Write your email"
                  className="w-full rounded-[10px] border border-overcast-concrete bg-white/30 px-3 py-3 font-lato text-base font-medium text-charcoal-gray outline-none placeholder:text-santas-grey focus:border-azul 768:py-3.75 768:text-lg"
                />
                <ErrorMessage
                  name="email"
                  component="p"
                  className="mt-1 font-lato text-sm text-red-500"
                />
              </div>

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
                    placeholder="Write your password"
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

              {status && (
                <p role="alert" className="font-lato text-sm text-red-500">
                  {status}
                </p>
              )}

              <Button
                type="submit"
                variant="unstyled"
                size="unstyled"
                disabled={isSubmitting}
                aria-busy={isSubmitting}
                className="w-full cursor-pointer rounded-[15px] bg-linear-to-r from-liberty-green to-welsh-green py-3 font-poppins text-xl font-normal text-white shadow-formBtn transition duration-150 hover:brightness-105 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 768:py-3.75 768:text-[25px]"
              >
                {isSubmitting ? 'Signing in...' : 'Sign In'}
              </Button>
            </div>

            {/* ----------------------------------------------- Links ----------------------------------------------- */}

            <div className="flex w-full flex-col items-center gap-3 768:gap-4.5">
              <Link
                to="/auth/doctor-forgot-password"
                className="text-center font-lato text-base font-medium text-biloxi-blue hover:underline 768:text-lg"
              >
                Forgot Password ?
              </Link>

              <p className="text-center font-lato text-base text-cool-gray 768:text-lg">
                Don’t have an account ?{' '}
                <Link to="/auth/doctor-register" className="text-azul hover:underline">
                  Register here
                </Link>
              </p>

              <BackToRoleSelection
                size="sm"
                onClick={() => navigate('/auth')}
                className="cursor-pointer"
              />
            </div>
          </Form>
        )}
      </Formik>
    </div>
  )
}

export default DoctorSignIn
