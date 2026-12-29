//---------------------Imports----------------//
import Button from "../common/Button";
import DoctorTextField from "../doctor/common/DoctorTextField";
import closeIcon from "../../assets/icons/admin/close.svg";

//---------------------Two Factor Code Modal----------------//
const TwoFactorCodeModal = ({ method, phone, onClose }) => {
  const channel = method === "sms" ? "SMS" : "WhatsApp";
  const lastTwoDigits = String(phone ?? "").replace(/\D/g, "").slice(-2);
  return (
    <div
      className="fixed inset-0 z-[100000] flex items-center justify-center overflow-y-auto bg-black/25 p-3 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden 640:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirmation-code-title"
        className="my-auto flex max-h-[calc(100dvh-1rem)] w-full max-w-[792px] flex-col overflow-y-auto rounded-[12px] bg-white p-4 shadow-xl [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden max-[420px]:p-3 640:h-[400px] 640:max-h-[calc(100dvh-2.5rem)] 640:w-[calc(100vw-40px)] 640:p-[40px]"
      >
        {/* Modal heading and verification instructions */}
        <div className="relative flex flex-col gap-3 max-[420px]:gap-2 640:gap-[18px]">
          <h2
            id="confirmation-code-title"
            className="font-poppins text-lg font-medium leading-7 text-(--color-black) max-[420px]:text-base max-[420px]:leading-6 640:text-xl 640:leading-[30px]"
          >
            Enter confirmation code
          </h2>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close popup"
            className="absolute right-0 top-0 flex h-[24px] w-[24px] shrink-0 cursor-pointer items-center justify-center rounded-full text-gray-700 hover:bg-gray-100 640:top-[3px]"
          >
            <img src={closeIcon} alt="" className="h-[24px] w-[24px]" />
          </button>

          {/* Confirmation instructions */}
          <p className="font-lato text-sm font-medium leading-5 text-(--color-dim-grey) max-[420px]:text-xs max-[420px]:leading-4 640:text-xl 640:leading-6">
            Enter the 6-digit code that we sent via {channel} to {lastTwoDigits ? `****** ***${lastTwoDigits}` : "your registered number"}.
          </p>

          <p className="font-lato text-sm font-medium leading-5 text-(--color-dim-grey) max-[420px]:text-xs max-[420px]:leading-4 640:text-xl 640:leading-6">
            It may take up to a minute for you to receive this code.
          </p>
        </div>

        {/* Confirmation code input */}
        <DoctorTextField
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          aria-label="6-digit confirmation code"
          placeholder="Enter code"
          className="mt-5 h-[58px] w-full rounded-[12px] border border-overcast-concrete px-4 font-lato text-base leading-5 text-overcast-concrete outline-none placeholder:text-overcast-concrete focus:border-(--color-primaryBlue) focus:ring-2 focus:ring-(--color-primaryBlue)/15 max-[420px]:mt-3 max-[420px]:h-12 max-[420px]:px-3 max-[420px]:text-sm max-[420px]:leading-5 640:mt-9 640:h-[78px] 640:px-8 640:text-[22px] 640:leading-[26px]"
        />

        {/* Button - UI only */}
        <Button
          type="button"
          variant="unstyled"
          size="unstyled"
          className="mt-5 flex h-[44px] w-full cursor-pointer items-center justify-center rounded-[10px] bg-biloxi-blue px-5 font-poppins text-base font-normal leading-6 text-white hover:bg-primaryBlueHover max-[420px]:mt-3 max-[420px]:h-10 max-[420px]:text-sm max-[420px]:leading-5 640:mt-[42px] 640:h-[50px] 640:text-xl 640:leading-[30px]"
        >
          Change Password
        </Button>
      </section>
    </div>
  );
};

export default TwoFactorCodeModal;
