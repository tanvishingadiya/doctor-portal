// --------------------------------------------------------All imports----------------------------------------------------//
import React, { useState } from "react";
import { ErrorMessage, Field, Form, Formik } from "formik";
import { Link, useLocation, useNavigate } from "react-router-dom";
import DoctorLogoBox from "../../../../components/auth/doctor/DoctorLogoBox";
import RegistrationProgress from "../../../../components/auth/doctor/RegistrationProgress";
import FormButton from "../../../../components/auth/doctor/FormButton";
import BackToRoleSelection from "../../../../components/auth/doctor/BackToRoleSelection";
import CountryStateFields from "../../../../components/auth/doctor/CountryStateFields";
import { patientRegisterInitialValues } from "../../../../formik/initialValues/auth.initialvalues";
import { patientRegisterSchema } from "../../../../formik/validationSchema/auth.validation";
import usericon from "../../../../assets/icons/auth/user_white.svg";
import eyeIcon from "../../../../assets/icons/admin/eye.svg";
import closeEyeIcon from "../../../../assets/icons/admin/close_eye.svg";

const PatientRegistration = () => {

  // Used to move to the next step (patient verify page)
  const navigate = useNavigate();
  // Used to read the data that was sent from another page
  const location = useLocation();
  // Data entered in later steps travels with the user; coming back to this page restores it
  const savedData = location.state?.formData;

  // -------------------------------------------------------- All States ----------------------------------------------------//

  // State to track password visibility independently
  // true = the password is shown as text, false = it is hidden with dots
  const [visible, setVisible] = useState({ password: false, confirmPassword: false });
  const toggleVisibility = (field) =>
    setVisible((prev) => ({ ...prev, [field]: !prev[field] }));

  return (
    <div className="flex w-full flex-col items-center gap-5 px-[2px] 768:gap-[32px]">
      {/* ----------------------------------------------- Header ----------------------------------------------- */}

      <div className="flex w-full flex-col items-center gap-3 text-center 768:gap-[32px]">
        {/* Patient icon box shown above the title */}
        <DoctorLogoBox icon={usericon} alt="Patient" bg="bg-azure-blue" />

        <div className="flex flex-col items-center gap-3 768:gap-[22px]">
          <h1 className="font-lato text-[24px] font-bold leading-none  text-black 768:text-[32px]">
            Patient Register
          </h1>
          {/* Sub heading */}
          <p className="font-lato text-sm leading-none text-cool-gray 768:text-[18px]">
            Create your account to access telemedicine services
          </p>
        </div>
      </div>

      {/* ----------------------------------------------- Registration Progress ----------------------------------------------- */}

      {/* Progress bar: this is step 1 of 4, so the bar is 25% full */}
      <RegistrationProgress
        currentStep={1}
        totalSteps={4}
        percentage={25}
        barColor="bg-azul"
        textColor="text-cool-gray"
        trackColor="bg-lilac-murmur"
        className="mb-0"
      />

      {/* Title of this step */}
      <h2 className="w-full text-left font-lato text-[20px] font-bold text-black 320:text-[24px] 768:text-[28px] 1024:text-[32px]">
        Account & Identity Information
      </h2>

      {/* ----------------------------------------------- Registration Form ----------------------------------------------- */}

      {/* Formik handles the values, the validation and the submit */}
      {/* enableReinitialize: the form refills itself when savedData changes (for example when coming back from the next step) */}
      <Formik
        enableReinitialize={true}
        initialValues={{ ...patientRegisterInitialValues, ...savedData }}
        validationSchema={patientRegisterSchema}
        // On submit: go to the verify page and carry all the entered data with the user
        onSubmit={(values) => {
          navigate("/auth/patient-verify", {
            state: { formData: { ...savedData, ...values } },
          });
        }}
      >
        {({ handleSubmit }) => (
          <Form noValidate className="flex w-full flex-col gap-3 768:gap-[22px]">
            {/* ----------------------------------------------- Input Fields ----------------------------------------------- */}

            <div className="flex flex-col gap-5 768:gap-[22px]">

              {/* First Name field: the error message shows below it if validation fails */}
              <div className="w-full">
                <label
                  htmlFor="firstName"
                  className="w-full h-[33px] mb-1 block font-poppins font-medium leading-none text-black 768:text-[22px] 320:text-[16px] "
                >
                  First Name <span className=" text-red">*</span>
                </label>
                <Field
                  id="firstName"
                  name="firstName"
                  type="text"
                  placeholder="Enter first name"
                  className="w-full rounded-[10px] border border-overcast-concrete bg-white/30 px-3 py-3 font-lato text-base font-medium text-charcoal-gray outline-none placeholder:text-ticketSubtle focus:border-azul 768:py-[15px] 320:text-[14px] 768:text-[18px] "
                />
                <ErrorMessage
                  name="firstName"
                  component="p"
                  className="mt-1 font-lato text-sm text-red "
                />
              </div>

              {/* Last Name field: the error message shows below it if validation fails */}
              <div className="w-full">
                <label
                  htmlFor="lastName"
                  className="w-full h-[33px] mb-1 block font-poppins font-medium leading-none text-black 768:text-[22px] 320:text-[16px] "
                >
                  Last Name <span className="ml-1 text-red">*</span>
                </label>
                <Field
                  id="lastName"
                  name="lastName"
                  type="text"
                  placeholder="Enter last name"
                  className="w-full min-w-0 rounded-[10px] border border-overcast-concrete bg-white/30 px-3 py-3 font-lato text-base font-medium text-charcoal-gray outline-none placeholder:text-ticketSubtle focus:border-royal-blue 768:py-[15px] 768:text-lg 768:leading-[22px]"
                />
                <ErrorMessage
                  name="lastName"
                  component="p"
                  className="mt-1 font-lato text-sm text-red"
                />
              </div>

              {/* Phone Number field: maximum 14 characters, so a country code like +91 fits */}
              <div className="w-full">
                <label
                  htmlFor="phone"
                  className="w-full h-[33px] mb-1 block font-poppins font-medium leading-none text-black 768:text-[22px] 320:text-[16px] "
                >
                  Phone Number <span className="ml-1 text-red">*</span>
                </label>
                <Field
                  id="phone"
                  name="phone"
                  type="tel"
                  maxLength={14}
                  placeholder="Enter phone number (e.g. +919876543210)"
                  className="w-full min-w-0 rounded-[10px] border border-overcast-concrete bg-white/30 px-3 py-3 font-lato text-base font-medium text-charcoal-gray outline-none placeholder:text-ticketSubtle focus:border-royal-blue 768:py-[15px] 768:text-lg 768:leading-[22px]"
                />
                <ErrorMessage
                  name="phone"
                  component="p"
                  className="mt-1 font-lato text-sm text-red"
                />
              </div>

              {/* Email Address field: the error message shows below it if validation fails */}
              <div className="w-full">
                <label
                  htmlFor="email"
                  className="w-full h-[33px] mb-1 block font-poppins font-medium leading-none text-black 768:text-[22px] 320:text-[16px] "
                >
                  Email Address <span className="ml-1 text-red">*</span>
                </label>
                <Field
                  id="email"
                  name="email"
                  type="email"
                  placeholder="Enter email"
                  className="w-full min-w-0 rounded-[10px] border border-overcast-concrete bg-white/30 px-3 py-3 font-lato text-base font-medium text-charcoal-gray outline-none placeholder:text-ticketSubtle focus:border-royal-blue 768:py-[15px] 768:text-lg 768:leading-[22px]"
                />
                <ErrorMessage
                  name="email"
                  component="p"
                  className="mt-1 font-lato text-sm text-red"
                />
              </div>




              {/* Password field: the eye button shows or hides the password */}
              <div className="w-full">
                <label
                  htmlFor="password"
                  className="w-full h-[33px] mb-1 block font-poppins font-medium leading-none text-black 768:text-[22px] 320:text-[16px] "
                >
                  Password <span className="ml-1 text-red">*</span>
                </label>
                <div className="relative w-full">
                  {/* The type changes between "text" and "password" with the visible.password state */}
                  {/* The [&::-ms-...] classes hide Edge's own eye icon, so only our eye is shown */}
                  <Field
                    id="password"
                    name="password"
                    type={visible.password ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Enter password"
                    className="w-full min-w-0 rounded-[10px] border border-overcast-concrete bg-white/30 px-3 py-3 pr-12 font-lato text-base font-medium text-charcoal-gray outline-none placeholder:text-ticketSubtle focus:border-royal-blue [&::-ms-clear]:hidden [&::-ms-reveal]:hidden 768:py-[15px] 768:text-lg 768:leading-[22px]"
                  />
                  {/* Eye button: flips the visible.password state, and the icon changes with it */}
                  <button
                    type="button"
                    onClick={() => toggleVisibility("password")}
                    aria-label={visible.password ? "Hide password" : "Show password"}
                    className="absolute right-[17px] top-1/2 -translate-y-1/2"
                  >
                    <img
                      src={visible.password ? closeEyeIcon : eyeIcon}
                      alt=""
                      className="size-5 object-contain"
                    />
                  </button>
                </div>
                <ErrorMessage
                  name="password"
                  component="p"
                  className="mt-1 font-lato text-sm text-red"
                />
              </div>

              {/* Confirm Password field: has its own show/hide state, separate from the password field */}
              <div className="w-full">
                <label
                  htmlFor="confirmPassword"
                  className="w-full h-[33px] mb-1 block font-poppins font-medium leading-none text-black 768:text-[22px] 320:text-[16px] "
                >
                  Confirm Password <span className="ml-1 text-red">*</span>
                </label>
                <div className="relative w-full">
                  <Field
                    id="confirmPassword"
                    name="confirmPassword"
                    type={visible.confirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Confirm password"
                    className="w-full min-w-0 rounded-[10px] border border-overcast-concrete bg-white/30 px-3 py-3 pr-12 font-lato text-base font-medium text-charcoal-gray outline-none placeholder:text-ticketSubtle focus:border-royal-blue [&::-ms-clear]:hidden [&::-ms-reveal]:hidden 768:py-[15px] 768:text-lg "
                  />
                  <button
                    type="button"
                    onClick={() => toggleVisibility("confirmPassword")}
                    aria-label={visible.confirmPassword ? "Hide password" : "Show password"}
                    className="absolute right-[17px] top-1/2 -translate-y-1/2"
                  >
                    <img
                      src={visible.confirmPassword ? closeEyeIcon : eyeIcon}
                      alt=""
                      className="size-5 object-contain"
                    />
                  </button>
                </div>
                <ErrorMessage
                  name="confirmPassword"
                  component="p"
                  className="mt-1 font-lato text-sm text-red"
                />
              </div>


              {/* Country and State / Region fields (the state list depends on the selected country) */}
              <CountryStateFields />
            </div>

            {/* ----------------------------------------------- Actions ----------------------------------------------- */}

            <div className="flex flex-col items-center gap-4 320:gap-3 768:gap-[22px]">
              {/* Button type is "button" and it calls Formik's handleSubmit, so the form is validated before moving on */}
              <FormButton type="button" variant="cta" onClick={handleSubmit}>
                Verify Phone & Email
              </FormButton>

              {/* Goes back to the role selection page */}
              <Link to="/">
                <BackToRoleSelection size="sm" />
              </Link>

              {/* Opens the sign in page for patients who already have an account */}
              <p className="font-lato 1024:text-[18px] 768:text-[16px] text-cool-gray">
                Already have an account?{" "}
                <Link
                  to="/auth/patient-signin"
                  className="cursor-pointer font-medium text-azul hover:underline"
                >
                  <span className="font-lato pl-2 font-medium leading-none 1024:text-[18px] 768:text-[16px]">Sign In here</span>
                </Link>
              </p>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default PatientRegistration;