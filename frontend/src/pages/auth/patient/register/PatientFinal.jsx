// --------------------------------------------------------All imports----------------------------------------------------//
import React from "react";
import { useNavigate } from "react-router-dom";
import DoctorLogoBox from "../../../../components/auth/doctor/DoctorLogoBox";
import FormButton from "../../../../components/auth/doctor/FormButton";
import userWhiteIcon from "../../../../assets/icons/auth/user_white.svg";
import checkIcon from "../../../../assets/icons/auth/green-circle-check.svg";

const PatientFinal = () => {

  // Used to open the dashboard when the button is clicked
  const navigate = useNavigate();

  // -------------------------------------------------------- All States ----------------------------------------------------//

  return (
    <div className="flex min-h-[520px] 768:min-h-[620px] 1024:min-h-[660px] w-full flex-col items-center justify-center gap-6 px-[2px] py-4 768:gap-[36px]">
      {/* ----------------------------------------------- Header ----------------------------------------------- */}

      <div className="flex w-full flex-col items-center gap-5 768:gap-[32px]">
        {/* Patient icon box with green success badge in the top-right corner */}
        <div className="relative inline-flex">
          <DoctorLogoBox icon={userWhiteIcon} alt="Patient" bg="bg-azure-blue" />

          {/* Green checkmark badge */}
          <div className="absolute -right-2.5 -top-2.5 flex size-[30px] items-center justify-center rounded-full">
            <img
              src={checkIcon}
              alt="Success"
              className="h-full w-full object-contain"
            />
          </div>
        </div>

        <div className="flex w-full flex-col items-center gap-2 text-center 768:gap-[22px]">
          <h1 className="font-lato text-[24px] font-bold leading-tight text-black 768:text-[32px] 768:leading-[38px]">
            Account Created Successfully!
          </h1>
          {/* Sub heading */}
          <p className="text-center font-lato text-sm font-normal leading-snug text-cool-gray 768:max-w-[37%] 768:text-[18px] 768:leading-[22px]">
            Congratulations! Your patient account has been created.
          </p>
        </div>
      </div>

      {/* ----------------------------------------------- Info Banner ----------------------------------------------- */}

      {/* Tells the patient what features are now available */}
      <div className="w-full rounded-[8px] border border-pale-blue bg-ghost-blue p-2.5">
        <p className="font-lato text-xs font-normal text-charcoal-gray 768:text-sm 768:leading-[17px]">
          You can now access your medical records, book appointments, and consult with healthcare professionals.
        </p>
      </div>

      {/* ----------------------------------------------- Action Button ----------------------------------------------- */}

      {/* Navigates the patient to the main dashboard */}
      <div className="flex w-full justify-center">
        <FormButton
          type="button"
          variant="cta"
          fullWidth={false}
          onClick={() => navigate("/patient/dashboard  ")}
          className="w-full rounded-[4px]! border-0! bg-azure-blue! py-[5px]! text-[18px]! font-normal! leading-[30px]! hover:bg-cobalt-blue! 768:w-[58.7%]"
        >
          Go to Dashboard
        </FormButton>
      </div>
    </div>
  );
};

export default PatientFinal;