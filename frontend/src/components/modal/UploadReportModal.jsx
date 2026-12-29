// -------------------------------------------------------- All Imports -------------------------------------------------------- //
import Button from "../common/Button";
import cloudIcon from "../../assets/icons/patient/cloud_icon.svg";

// -------------------------------------------------------- Upload Report Modal Component -------------------------------------------------------- //
const UploadReportModal = ({ onClose }) => {
  // -------------------------------------------------------- JSX -------------------------------------------------------- //
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="upload-report-title"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/25 p-3"
    >
      <div className="w-[94%] 640:w-[85%] 768:w-[75%] 1024:w-[65%] 1280:w-[50%] 1536:w-[40%] max-h-[95dvh] overflow-y-auto rounded-[12px] bg-white font-poppins text-liberty-blue shadow-xl">
        <div className="p-[16px] 640:p-[24px] 1024:p-[32px] 1280:p-[40px]">

          {/* -------------------------------------------------------- Modal Heading -------------------------------------------------------- */}
          <h2
            id="upload-report-title"
            className="px-[4px] 640:px-[10px] font-poppins text-[18px] 640:text-[20px] font-medium leading-[30px] text-liberty-blue"
          >
            Upload Report
          </h2>

          {/* -------------------------------------------------------- Record Type -------------------------------------------------------- */}
          <div className="mt-[14px] flex flex-col gap-[12px] p-[10px]">
            {["Upcoming Appointment", "General Record"].map((type, index) => (
              <div
                key={type}
                className="flex min-h-[22px] items-center gap-[10px] 640:gap-[18px] font-lato text-[16px] font-normal leading-[19px] text-black"
              >
                <span
                  className={`flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border-[2px] bg-white ${
                    index === 0 ? "border-biloxi-blue" : "border-overcast-concrete"
                  }`}
                >
                  {index === 0 && (
                    <span className="h-[16px] w-[16px] shrink-0 rounded-full bg-biloxi-blue" />
                  )}
                </span>
                <span>{type}</span>
              </div>
            ))}
          </div>

          {/* -------------------------------------------------------- Report Type -------------------------------------------------------- */}
          <div className="mt-[14px] flex min-h-[80px] w-full min-w-0 max-w-[439.25px] items-center px-[4px] 640:px-[10px]">
            {["Lab Report", "Prescription", "Other"].map((type, index) => (
              <span
                key={type}
                className={`flex min-h-[51px] min-w-0 flex-1 items-center justify-center rounded-[8px] px-[2px] 640:px-[8px] font-poppins text-[12px] 640:text-[18px] leading-[1.3] 640:leading-[27px] text-center whitespace-normal 640:whitespace-nowrap ${
                  index === 0
                    ? "bg-chrome-white-e8f2fa font-normal text-cotton-blue"
                    : "font-medium text-gray-navy"
                }`}
              >
                {type}
              </span>
            ))}
          </div>

          {/* -------------------------------------------------------- File Upload Area -------------------------------------------------------- */}
          <div className="mt-[14px] flex min-h-[142px] flex-col items-center justify-center gap-[12px] 640:gap-[16px] rounded-[5px] border-[1.5px] border-dashed border-mischka bg-dr-white px-[12px] py-[19px]">
            <img
              src={cloudIcon}
              alt=""
              className="h-[26px] w-[40px] shrink-0 object-contain"
            />
            <p className="font-lato text-[14px] 640:text-[18px] font-normal leading-[22px] text-ground-truth">
              .jpg, .png, .pdf
            </p>
            <p className="text-center font-lato text-[14px] 640:text-[18px] font-medium leading-[22px] text-tranquil-black">
              Drag &amp; Drop or <span className="text-tranquil-black">Browse</span>
            </p>
          </div>

          {/* -------------------------------------------------------- Upload Button -------------------------------------------------------- */}
          <Button
            type="button"
            variant="unstyled"
            size="unstyled"
            className="mt-[12px] h-[50px] w-full rounded-[10px] bg-biloxi-blue font-poppins text-[16px] 640:text-[20px] font-medium leading-[30px] text-white"
          >
            Upload
          </Button>

          {/* -------------------------------------------------------- Description -------------------------------------------------------- */}
          <div className="mt-[14px] px-[4px] 640:px-[10px]">
            <p className="block font-poppins text-[16px] 640:text-[18px] font-medium leading-[27px] text-deep-slate-gray">
              Add Description
            </p>

            {/* Static description box - no typing functionality. */}
            <div className="mt-[8px] flex h-[74px] min-h-[74px] w-full items-start rounded-[6px] border border-bellflower-blue bg-wash-me px-[10px] py-[6px] font-lato text-[12px] text-textPlaceholder">
              Provide additional context for the cancellation...
            </div>
          </div>

          {/* -------------------------------------------------------- Save and Cancel -------------------------------------------------------- */}
          <div className="mt-[14px] flex flex-wrap justify-end gap-[10px] 640:gap-[18px] px-[4px] 640:px-[10px]">
            <Button
              type="button"
              variant="unstyled"
              size="unstyled"
              className="h-[44px] min-w-[60px] rounded-[14px] border border-bellflower-blue bg-white px-[10px] py-[10px] font-poppins text-[16px] font-normal leading-[24px] text-liberty-blue"
            >
              Save
            </Button>

            <Button
              type="button"
              variant="unstyled"
              size="unstyled"
              onClick={onClose}
              className="h-[44px] min-w-[77px] cursor-pointer rounded-[14px] bg-glowing-brake-disc px-[10px] py-[10px] font-poppins text-[16px] font-normal leading-[24px] text-white"
            >
              Cancel
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

// -------------------------------------------------------- Export -------------------------------------------------------- //
export default UploadReportModal;
