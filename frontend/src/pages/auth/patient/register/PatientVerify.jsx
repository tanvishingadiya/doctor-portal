// --------------------------------------------------------All imports----------------------------------------------------//
import React from "react";
import { Form, Formik } from "formik";
import { useLocation, useNavigate } from "react-router-dom";
import DoctorLogoBox from "../../../../components/auth/doctor/DoctorLogoBox";
import FormButton from "../../../../components/auth/doctor/FormButton";
import GoBack from "../../../../components/auth/doctor/GoBack";
import OtpInputGroup from "../../../../components/auth/doctor/OtpInputGroup";
import { patientVerificationInitialValues } from "../../../../formik/initialValues/auth.initialvalues";
import { patientVerificationSchema } from "../../../../formik/validationSchema/auth.validation";
import usericon from "../../../../assets/icons/auth/circle_check.svg";

const PatientVerify = () => {

  // Used to move to the next step (personal info page)
  const navigate = useNavigate();
  // Used to read the data that was sent from the registration step
  const location = useLocation();
  // Data entered in earlier or later steps travels with the user; coming back to this page restores it
  const savedData = location.state?.formData;

  // -------------------------------------------------------- All States ----------------------------------------------------//

  return (
    <div className="flex w-full flex-col items-center gap-6 px-[2px] 768:gap-[36px]">
      {/* ----------------------------------------------- Header ----------------------------------------------- */}

      <div className="flex w-full flex-col items-center gap-5 text-center 768:gap-[32px]">
        {/* Verification icon box shown above the title */}
        <DoctorLogoBox icon={usericon} alt="Verify" bg="bg-azure-blue" />

        <div className="flex flex-col items-center gap-3 768:gap-[22px]">
          <h1 className="font-lato text-[24px] font-bold leading-none text-black 768:text-[32px]">
            Verify Your Identity
          </h1>
          {/* Sub heading */}
          <p className="font-lato text-sm leading-none text-cool-gray 768:text-[18px]">
            Enter the 6-digit OTP sent to your phone number and email.
          </p>
        </div>
      </div>

      {/* ----------------------------------------------- Verification Form ----------------------------------------------- */}

      {/* Formik handles the 6-digit OTP values, the validation and the submit */}
      <Formik
        initialValues={patientVerificationInitialValues}
        validationSchema={patientVerificationSchema}
        // On submit: verify the OTP and carry the saved registration data to the personal info step
        onSubmit={() => {

          navigate("/auth/patient-personalinfo", {
            state: { formData: savedData },
          });
        }}
      >
        {({ handleSubmit }) => (
          <Form noValidate className="flex w-full flex-col items-center gap-6 768:gap-[28px]">
            {/* 6-digit OTP input boxes with countdown timer and resend trigger */}
            <OtpInputGroup
              name="otp"
              length={6}
              resendSeconds={104}

            />

            {/* ----------------------------------------------- Actions ----------------------------------------------- */}

            {/* Button type is "button" and it calls Formik's handleSubmit, so all 6 OTP digits are validated before moving on */}
            <FormButton type="button" variant="cta" onClick={handleSubmit}>
              Verify OTP
            </FormButton>

            {/* Informational note explaining OTP expiration and retry limits */}
            <div className="w-full rounded-[8px] border border-community-blue-border bg-community-blue-hover/60 px-4 py-3 text-left">
              <p className="text-left font-lato text-[14px] leading-relaxed text-charcoal-gray">
                <span className="font-medium text-royal-blue">Note:</span>{" "}
                <span className="font-normal text-rogue-blue">
                  You cannot proceed to the next step until OTP verification is successful. The OTP will expire after the time limit. Limited retry attempts are allowed.
                </span>
              </p>
            </div>

            {/* Goes back to the account registration step while preserving entered form data */}
            <div className="flex w-full items-center justify-center">
              <GoBack
                onClick={() =>
                  navigate("/auth/patient-register", {
                    state: { formData: savedData },
                  })
                }
              />
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default PatientVerify;