// --------------------------------------------------------All imports----------------------------------------------------//
import React from "react";
import { ErrorMessage, Field, Form, Formik } from "formik";
import { Link, useLocation, useNavigate } from "react-router-dom";
import DoctorLogoBox from "../../../../components/auth/doctor/DoctorLogoBox";
import RegistrationProgress from "../../../../components/auth/doctor/RegistrationProgress";
import FormButton from "../../../../components/auth/doctor/FormButton";
import { patientPersonalInfoInitialValues } from "../../../../formik/initialValues/auth.initialvalues";
import { patientPersonalInfoSchema } from "../../../../formik/validationSchema/auth.validation";
import userWhiteIcon from "../../../../assets/icons/auth/user_white.svg";
import dropdownIcon from "../../../../assets/icons/auth/dropdown_icon.svg";
import { genderOptions, bloodGroupOptions } from "../../../../data/auth/patientDropdownData";

const PatientPersonalInfo = () => {

  // Used to move to the next step (patient health info page)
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

      {/* Progress bar: this is step 2 of 4, so the bar is 50% full */}
      <RegistrationProgress
        currentStep={2}
        totalSteps={4}
        percentage={50}
        barColor="bg-azul"
        textColor="text-cool-gray"
        trackColor="bg-lilac-murmur"
        className="mb-0"
      />

      {/* Title of this step */}
      <h2 className="w-full text-left font-lato text-[20px] font-bold text-black 320:text-[24px] 768:text-[28px] 1024:text-[32px]">
        Personal Information
      </h2>

      {/* ----------------------------------------------- Registration Form ----------------------------------------------- */}

      {/* Formik handles the values, the validation and the submit */}
      {/* enableReinitialize: the form refills itself when savedData changes (for example when coming back from the next step) */}
      <Formik
        enableReinitialize={true}
        initialValues={{ ...patientPersonalInfoInitialValues, ...savedData }}
        validationSchema={patientPersonalInfoSchema}
        // On submit: go to the health info page and carry all the entered data with the user
        onSubmit={(values) => {
          navigate("/auth/patient-healthinfo", {
            state: { formData: { ...savedData, ...values } },
          });
        }}
      >
        {({ handleSubmit, values }) => (
          <Form noValidate className="flex w-full flex-col gap-3 768:gap-[22px]">
            {/* ----------------------------------------------- Input Fields ----------------------------------------------- */}

            <div className="flex flex-col gap-5 768:gap-[22px]">

              {/* Date of Birth field: required field; the error message shows below it if validation fails */}
              <div className="w-full">
                <label
                  htmlFor="dob"
                  className="w-full h-[33px] mb-1 block font-poppins font-medium leading-none text-black 768:text-[22px] 320:text-[16px]"
                >
                  Date of Birth <span className="ml-1 text-red">*</span>
                </label>
                <Field
                  id="dob"
                  name="dob"
                  type="date"
                  placeholder="YYYY-MM-DD"
                  className="w-full rounded-[10px] border border-overcast-concrete cursor-pointer bg-white/30 px-3 py-3 font-lato text-base font-medium text-charcoal-gray outline-none placeholder:text-ticketSubtle focus:border-azul 768:py-[15px] 320:text-[14px] 768:text-[18px]"
                />
                <ErrorMessage
                  name="dob"
                  component="p"
                  className="mt-1 font-lato text-sm text-red"
                />
              </div>

              {/* Gender field: required dropdown populated from genderOptions */}
              <div className="w-full">
                <label
                  htmlFor="gender"
                  className="w-full h-[33px] mb-1 block font-poppins font-medium leading-none text-black 768:text-[22px] 320:text-[16px]"
                >
                  Gender <span className="ml-1 text-red">*</span>
                </label>
                <div className="relative w-full">
                  <Field
                    as="select"
                    id="gender"
                    name="gender"
                    className="h-12 w-full min-w-0 cursor-pointer appearance-none rounded-[10px] border border-overcast-concrete bg-white/30 pl-3 pr-14 font-lato text-base text-charcoal-gray outline-none focus:border-azul 768:h-[54px] 768:text-lg 768:leading-[22px]"
                  >
                    <option value="" disabled hidden className="font-lato text-charcoal-gray">
                      Select gender
                    </option>
                    {genderOptions.map((opt) => (
                      <option key={opt.value} value={opt.value} className="font-lato text-black">
                        {opt.label}
                      </option>
                    ))}
                  </Field>
                  {/* Custom dropdown arrow icon overlay */}
                  <div className="pointer-events-none absolute right-0 top-0 flex h-full w-12 items-center justify-center rounded-r-[10px] border-l border-overcast-concrete text-black 768:w-[57px]">
                    <img src={dropdownIcon} alt="Dropdown" className="h-[19px] w-[19px]" />
                  </div>
                </div>
                <ErrorMessage
                  name="gender"
                  component="p"
                  className="mt-1 font-lato text-sm text-red"
                />
              </div>

              {/* Blood Group field: optional dropdown populated from bloodGroupOptions */}
              <div className="w-full">
                <label
                  htmlFor="bloodGroup"
                  className="w-full h-[33px] mb-1 block font-poppins font-medium leading-none text-black 768:text-[22px] 320:text-[16px]"
                >
                  Blood Group
                </label>
                <div className="relative w-full">
                  <Field
                    as="select"
                    id="bloodGroup"
                    name="bloodGroup"
                    className="h-12 w-full min-w-0 cursor-pointer appearance-none rounded-[10px] border border-overcast-concrete bg-white/30 pl-3 pr-14 font-lato text-base text-charcoal-gray outline-none focus:border-azul 768:h-[54px] 768:text-lg 768:leading-[22px]"
                  >
                    <option value="" disabled hidden className="font-lato text-charcoal-gray">
                      Select blood group
                    </option>
                    {bloodGroupOptions.map((opt) => (
                      <option key={opt.value} value={opt.value} className="font-lato text-black">
                        {opt.label}
                      </option>
                    ))}
                  </Field>
                  {/* Custom dropdown arrow icon overlay */}
                  <div className="pointer-events-none absolute right-0 top-0 flex h-full w-12 items-center justify-center rounded-r-[10px] border-l border-overcast-concrete text-black 768:w-[57px]">
                    <img src={dropdownIcon} alt="Dropdown" className="h-[19px] w-[19px]" />
                  </div>
                </div>
                <ErrorMessage
                  name="bloodGroup"
                  component="p"
                  className="mt-1 font-lato text-sm text-red"
                />
              </div>

              {/* Emergency Contact Number field: required; maximum 14 characters so a country code like +91 fits */}
              <div className="w-full">
                <label
                  htmlFor="emergencyContact"
                  className="w-full h-[33px] mb-1 block font-poppins font-medium leading-none text-black 768:text-[22px] 320:text-[16px]"
                >
                  Emergency Contact Number <span className="ml-1 text-red">*</span>
                </label>
                <Field
                  id="emergencyContact"
                  name="emergencyContact"
                  type="tel"
                  maxLength={14}
                  placeholder="Enter emergency contact number"
                  className="w-full min-w-0 rounded-[10px] border border-overcast-concrete bg-white/30 px-3 py-3 font-lato text-base font-medium text-charcoal-gray outline-none placeholder:text-ticketSubtle focus:border-azul 768:py-[15px] 768:text-lg 768:leading-[22px]"
                />
                <ErrorMessage
                  name="emergencyContact"
                  component="p"
                  className="mt-1 font-lato text-sm text-red"
                />
              </div>

              {/* Emergency Contact Name field: optional; the error message shows below it if validation fails */}
              <div className="w-full">
                <label
                  htmlFor="emergencyName"
                  className="w-full h-[33px] mb-1 block font-poppins font-medium leading-none text-black 768:text-[22px] 320:text-[16px]"
                >
                  Emergency Contact Name
                </label>
                <Field
                  id="emergencyName"
                  name="emergencyName"
                  type="text"
                  placeholder="Enter contact person name"
                  className="w-full min-w-0 rounded-[10px] border border-overcast-concrete bg-white/30 px-3 py-3 font-lato text-base font-medium text-charcoal-gray outline-none placeholder:text-ticketSubtle focus:border-azul 768:py-[15px] 768:text-lg 768:leading-[22px]"
                />
                <ErrorMessage
                  name="emergencyName"
                  component="p"
                  className="mt-1 font-lato text-sm text-red"
                />
              </div>

            </div>

            {/* ----------------------------------------------- Actions ----------------------------------------------- */}

            {/* Previous and Next buttons: stacked on mobile, side by side from 768px */}
            <div className="flex w-full flex-col items-center justify-between gap-3 pt-2 768:flex-row">
              {/* Goes back to the verification step while preserving entered form data */}
              <Link
                to="/auth/patient-verify"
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

export default PatientPersonalInfo;