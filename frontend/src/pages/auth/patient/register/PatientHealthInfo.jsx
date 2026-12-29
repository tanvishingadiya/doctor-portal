// --------------------------------------------------------All imports----------------------------------------------------//
import React from "react";
import { ErrorMessage, Field, Form, Formik } from "formik";
import { Link, useLocation, useNavigate } from "react-router-dom";
import DoctorLogoBox from "../../../../components/auth/doctor/DoctorLogoBox";
import RegistrationProgress from "../../../../components/auth/doctor/RegistrationProgress";
import FormButton from "../../../../components/auth/doctor/FormButton";
import { patientHealthInfoInitialValues } from "../../../../formik/initialValues/auth.initialvalues";
import { patientHealthInfoSchema } from "../../../../formik/validationSchema/auth.validation";
import userWhiteIcon from "../../../../assets/icons/auth/user_white.svg";

const PatientHealthInfo = () => {

  // Used to move to the next step (patient consent page)
  const navigate = useNavigate();
  // Used to read the data that was sent from another page
  const location = useLocation();
  // Data entered in earlier or later steps travels with the user; coming back to this page restores it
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

      {/* Progress bar: this is step 3 of 4, so the bar is 75% full */}
      <RegistrationProgress
        currentStep={3}
        totalSteps={4}
        percentage={75}
        barColor="bg-azul"
        textColor="text-cool-gray"
        trackColor="bg-lilac-murmur"
        className="mb-0"
      />

      {/* Title of this step */}
      <h2 className="w-full text-left font-lato text-[20px] font-bold text-black 320:text-[24px] 768:text-[28px] 1024:text-[32px]">
        Address &amp; Health Information
      </h2>

      {/* ----------------------------------------------- Registration Form ----------------------------------------------- */}

      {/* Formik handles the values, the validation and the submit */}
      {/* enableReinitialize: the form refills itself when savedData changes (for example when coming back from the next step) */}
      <Formik
        enableReinitialize={true}
        initialValues={{ ...patientHealthInfoInitialValues, ...savedData }}
        validationSchema={patientHealthInfoSchema}
        // On submit: go to the consent page and carry all the entered data with the user
        onSubmit={(values) => {
          navigate("/auth/patient-consent", {
            state: { formData: { ...savedData, ...values } },
          });
        }}
      >
        {({ handleSubmit, values }) => (
          <Form noValidate className="flex w-full flex-col gap-3 768:gap-[22px]">
            {/* ----------------------------------------------- Input Fields ----------------------------------------------- */}

            <div className="flex flex-col gap-5 768:gap-[22px]">

              {/* Full Address field: required multi-line input; the error message shows below it if validation fails */}
              {/* Full Address field: required multi-line input; the error message shows below it if validation fails */}
              <div className="w-full">
                <label
                  htmlFor="fullAddress"
                  className="w-full h-[33px] mb-1 block font-poppins font-medium leading-none text-black 768:text-[22px] 320:text-[16px]"
                >
                  Full Address <span className="ml-1 text-red">*</span>
                </label>
                <Field
                  as="textarea"
                  id="fullAddress"
                  name="fullAddress"
                  rows={1}
                  placeholder="Enter full address"
                  className="w-full min-w-0 resize-none rounded-[10px] border border-overcast-concrete bg-white/30 px-3 py-3 font-lato text-base font-medium text-charcoal-gray outline-none placeholder:text-ticketSubtle focus:border-azul 768:py-[15px] 768:text-lg 768:leading-[22px]"
                />
                <ErrorMessage
                  name="fullAddress"
                  component="p"
                  className="mt-1 font-lato text-sm text-red"
                />
              </div>

              {/* Zipcode field: required; the error message shows below it if validation fails */}
              <div className="w-full">
                <label
                  htmlFor="zipcode"
                  className="w-full h-[33px] mb-1 block font-poppins font-medium leading-none text-black 768:text-[22px] 320:text-[16px]"
                >
                  Zipcode <span className="ml-1 text-red">*</span>
                </label>
                <Field
                  id="zipcode"
                  name="zipcode"
                  type="text"
                  placeholder="Enter zipcode"
                  className="w-full min-w-0 rounded-[10px] border border-overcast-concrete bg-white/30 px-3 py-3 font-lato text-base font-medium text-charcoal-gray outline-none placeholder:text-ticketSubtle focus:border-azul 768:py-[15px] 768:text-lg 768:leading-[22px]"
                />
                <ErrorMessage
                  name="zipcode"
                  component="p"
                  className="mt-1 font-lato text-sm text-red"
                />
              </div>

              {/* Location (State) field: required; the error message shows below it if validation fails */}
              <div className="w-full">
                <label
                  htmlFor="location"
                  className="w-full h-[33px] mb-1 block font-poppins font-medium leading-none text-black 768:text-[22px] 320:text-[16px]"
                >
                  Location (State) <span className="ml-1 text-red">*</span>
                </label>
                <Field
                  id="location"
                  name="location"
                  type="text"
                  placeholder="Enter location"
                  className="w-full min-w-0 rounded-[10px] border border-overcast-concrete bg-white/30 px-3 py-3 font-lato text-base font-medium text-charcoal-gray outline-none placeholder:text-ticketSubtle focus:border-azul 768:py-[15px] 768:text-lg 768:leading-[22px]"
                />
                <ErrorMessage
                  name="location"
                  component="p"
                  className="mt-1 font-lato text-sm text-red"
                />
              </div>

              {/* Health Insurance Status: required radio group; only one option can be selected */}
              <fieldset className="flex flex-col gap-3">
                <legend className="mb-1 block font-poppins font-medium leading-none text-black 768:text-[22px] 320:text-[16px]">
                  Health Insurance Status <span className="ml-1 text-red">*</span>
                </legend>

                <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                  {/* Radio: the patient has insurance */}
                  <label className="flex cursor-pointer items-center gap-3 font-lato text-base text-black 768:text-[18px]">
                    <Field
                      type="radio"
                      name="insuranceStatus"
                      value="insured"
                      className="size-5 cursor-pointer accent-azul 768:size-6"
                    />
                    <span>I have insurance</span>
                  </label>

                  {/* Radio: the patient has no insurance */}
                  <label className="flex cursor-pointer items-center gap-3 font-lato text-base text-black 768:text-[18px]">
                    <Field
                      type="radio"
                      name="insuranceStatus"
                      value="uninsured"
                      className="size-5 cursor-pointer accent-azul 768:size-6"
                    />
                    <span>No insurance</span>
                  </label>
                </div>
                <ErrorMessage
                  name="insuranceStatus"
                  component="p"
                  className="mt-1 font-lato text-sm text-red"
                />
              </fieldset>

              {/* Service Key field: optional; the error message shows below it if validation fails */}
              <div className="w-full">
                <label
                  htmlFor="serviceKey"
                  className="w-full h-[33px] mb-1 block font-poppins font-medium leading-none text-black 768:text-[22px] 320:text-[16px]"
                >
                  Service Key
                </label>
                <Field
                  as="textarea"
                  id="serviceKey"
                  name="serviceKey"
                  rows={2}
                  placeholder="Enter service key if you have one"
                  className="w-full min-w-0 rounded-[10px] border border-overcast-concrete bg-white/30 px-3 py-3 font-lato text-base font-medium text-charcoal-gray outline-none placeholder:text-ticketSubtle focus:border-azul 768:py-[15px] 768:text-lg 768:leading-[22px]"
                />
                <ErrorMessage
                  name="serviceKey"
                  component="p"
                  className="mt-1 font-lato text-sm text-red"
                />
              </div>

            </div>

            {/* ----------------------------------------------- Actions ----------------------------------------------- */}

            {/* Previous and Next buttons: stacked on mobile, side by side from 768px */}
            <div className="flex w-full flex-col items-center justify-between gap-3 pt-2 768:flex-row">
              {/* Goes back to the personal info step while preserving entered form data */}
              <Link
                to="/auth/patient-personalinfo"
                state={{ formData: { ...savedData, ...values } }}
                className="flex w-full items-center justify-center rounded-[4px] border border-blueberry-whip px-5 py-2.5 font-lato text-sm font-normal text-charcoal-gray transition-colors hover:bg-cloud-gray focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-cool-gray/40 768:w-[26.5%]"
              >
                Previous
              </Link>

              {/* Button type is "button" and it calls Formik's handleSubmit, so the form is validated before moving on */}
              <FormButton
                type="button"
                variant="solid"
                fullWidth={false}
                onClick={handleSubmit}
                className="w-full 768:w-[26.5%]"
              >
                Next &rarr;
              </FormButton>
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

export default PatientHealthInfo;