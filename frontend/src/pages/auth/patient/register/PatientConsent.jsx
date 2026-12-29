// --------------------------------------------------------All imports----------------------------------------------------//
import React from "react";
import { ErrorMessage, Field, Form, Formik } from "formik";
import { Link, useLocation, useNavigate } from "react-router-dom";
import DoctorLogoBox from "../../../../components/auth/doctor/DoctorLogoBox";
import RegistrationProgress from "../../../../components/auth/doctor/RegistrationProgress";
import FormButton from "../../../../components/auth/doctor/FormButton";
import { patientConsentInitialValues } from "../../../../formik/initialValues/auth.initialvalues";
import { patientConsentSchema } from "../../../../formik/validationSchema/auth.validation";
import userWhiteIcon from "../../../../assets/icons/auth/user_white.svg";
import checkboxChecked from "../../../../assets/icons/auth/checkbox_checked.svg";
import checkboxUnchecked from "../../../../assets/icons/auth/checkbox_unchecked.svg";

const PatientConsent = () => {

  // Used to move to the next step (account created page)
  const navigate = useNavigate();
  // Used to read the data that was sent from another page
  const location = useLocation();
  // Data entered in earlier steps travels with the user; coming back to this page restores it
  const savedData = location.state?.formData;

  // -------------------------------------------------------- All States ----------------------------------------------------//

  return (
    <div className="flex w-full flex-col items-center gap-5 px-[2px] 768:gap-[22px]">
      {/* ----------------------------------------------- Header ----------------------------------------------- */}

      <div className="flex w-full flex-col items-center gap-3 text-center 768:gap-[32px]">
        {/* Patient icon box shown above the title */}
        <DoctorLogoBox icon={userWhiteIcon} alt="Patient" bg="bg-azure-blue" />

        <div className="flex flex-col items-center gap-3 768:gap-[22px]">
          <h1 className="font-lato text-[24px] font-bold leading-none text-black 768:text-[32px]">
            Patient Register
          </h1>
          {/* Sub heading */}
          <p className="font-lato text-sm leading-none text-cool-gray 768:text-[18px]">
            Create your account to access telemedicine services
          </p>
        </div>
      </div>

      {/* ----------------------------------------------- Registration Progress ----------------------------------------------- */}

      {/* Progress bar: this is step 4 of 4, so the bar is 100% full */}
      <RegistrationProgress
        currentStep={4}
        totalSteps={4}
        percentage={100}
        barColor="bg-azul"
        textColor="text-cool-gray"
        trackColor="bg-lilac-murmur"
        className="mb-0"
      />

      {/* Title of this step */}
      <h2 className="w-full text-left font-lato text-[20px] font-bold text-black 320:text-[24px] 768:text-[28px] 1024:text-[32px]">
        Terms &amp; Consent
      </h2>

      {/* ----------------------------------------------- Consent Form ----------------------------------------------- */}

      {/* Formik handles the values, the validation and the submit */}
      {/* enableReinitialize: the form refills itself when savedData changes */}
      <Formik
        enableReinitialize={true}
        initialValues={{ ...patientConsentInitialValues, ...savedData }}
        validationSchema={patientConsentSchema}
        // On submit: go to the account created page with all the data collected from the 4 steps
        onSubmit={(values) => {
          navigate("/auth/patient-final", {
            state: { formData: { ...savedData, ...values } },
          });
        }}
      >
        {({ handleSubmit, values }) => (
          <Form noValidate className="flex w-full flex-col gap-3 768:gap-[22px]">
            {/* ----------------------------------------------- Consent Checkboxes ----------------------------------------------- */}

            <div className="flex flex-col gap-4 py-4 px-2">

              {/* Terms & Conditions checkbox: required; the real checkbox is hidden (sr-only), the SVG below is shown */}
              <div className="flex flex-col">
                <label className="flex cursor-pointer items-start gap-3 select-none">
                  <Field
                    type="checkbox"
                    name="terms"
                    className="sr-only"
                  />
                  <img
                    src={values.terms ? checkboxChecked : checkboxUnchecked}
                    alt=""
                    aria-hidden="true"
                    className="mt-0.5 size-[16.8px] shrink-0 object-contain"
                  />
                  <span className="font-lato text-sm font-normal text-charcoal-gray 768:text-base">
                    I accept the Terms &amp; Conditions
                  </span>
                </label>
                <ErrorMessage
                  name="terms"
                  component="p"
                  className="mt-1 font-lato text-sm text-red"
                />
              </div>

              {/* Privacy Policy checkbox: required; the error message shows below it if unchecked */}
              <div className="flex flex-col">
                <label className="flex cursor-pointer items-start gap-3 select-none">
                  <Field
                    type="checkbox"
                    name="privacy"
                    className="sr-only"
                  />
                  <img
                    src={values.privacy ? checkboxChecked : checkboxUnchecked}
                    alt=""
                    aria-hidden="true"
                    className="mt-0.5 size-[16.8px] shrink-0 object-contain"
                  />
                  <span className="font-lato text-sm font-normal text-charcoal-gray 768:text-base">
                    I accept the Privacy Policy
                  </span>
                </label>
                <ErrorMessage
                  name="privacy"
                  component="p"
                  className="mt-1 font-lato text-sm text-red"
                />
              </div>

              {/* Telemedicine consent checkbox: required; the error message shows below it if unchecked */}
              <div className="flex flex-col">
                <label className="flex cursor-pointer items-start gap-3 select-none">
                  <Field
                    type="checkbox"
                    name="telemedicine"
                    className="sr-only"
                  />
                  <img
                    src={values.telemedicine ? checkboxChecked : checkboxUnchecked}
                    alt=""
                    aria-hidden="true"
                    className="mt-0.5 size-[16.8px] shrink-0 object-contain"
                  />
                  <span className="font-lato text-sm font-normal leading-snug text-charcoal-gray 768:text-base">
                    I acknowledge and consent to receiving telemedicine services
                  </span>
                </label>
                <ErrorMessage
                  name="telemedicine"
                  component="p"
                  className="mt-1 font-lato text-sm text-red"
                />
              </div>

            </div>

            {/* ----------------------------------------------- Actions ----------------------------------------------- */}

            {/* Button type is "button" and it calls Formik's handleSubmit, so all 3 checkboxes are validated before moving on */}
            <div className="w-full pt-1">
              <FormButton
                type="button"
                variant="cta"
                onClick={handleSubmit}
                className="text-lg! 768:text-xl!"
              >
                Create Account
              </FormButton>
            </div>

            {/* Goes back to the health info step while preserving entered form data */}
            <div className="flex w-full justify-start">
              <Link
                to="/auth/patient-healthinfo"
                state={{ formData: { ...savedData, ...values } }}
                className="flex w-full items-center justify-center rounded-[4px] border border-blueberry-whip px-5 py-2.5 font-lato text-sm font-normal text-charcoal-gray transition-colors hover:bg-cloud-gray focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-cool-gray/40 768:w-[26.5%]"
              >
                Previous
              </Link>
            </div>

            {/* Opens the sign in page for patients who already have an account */}
            <p className="text-center font-lato 1024:text-[18px] 768:text-[16px] text-cool-gray">
              Already have an account?{" "}
              <Link
                to="/auth/patient-signin"
                className="cursor-pointer font-medium text-azul hover:underline"
              >
                <span className="font-lato pl-2 font-medium leading-none 1024:text-[18px] 768:text-[16px]">
                  Sign In here
                </span>
              </Link>
            </p>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default PatientConsent;