
 // -------------------------------------------------------- All Imports -------------------------------------------------------- //
import { Link } from "react-router-dom";

// Import icons for report actions.
import shareIcon from "../../../assets/icons/patient/share_icon.svg";
import previewIcon from "../../../assets/icons/patient/preview_icon.svg";
import purpleDownloadIcon from "../../../assets/icons/patient/purple_downloadicon.svg";
import cancelIcon from "../../../assets/icons/patient/cancel_icon.svg";

// Import icons for different report file types.
import bloodTestIcon from "../../../assets/icons/patient/bloodtest_icon.svg";
import chestXrayIcon from "../../../assets/icons/patient/chestxray_icon.svg";

// -------------------------------------------------------- Common Styles -------------------------------------------------------- //
// Common styling for report action links.
const actionClass =
  "inline-flex w-auto max-w-full shrink-0 items-center justify-center whitespace-nowrap rounded-[4px] p-[6px] px-0 sm:px-[2px] font-lato font-normal ";

// -------------------------------------------------------- Medical Report Card Component -------------------------------------------------------- //
const MedicalReportCard = ({ record }) => {
  // Check whether the report file is a PDF.
  const isPdf = record.fileType === "pdf";

  // Check whether the report status is Normal.
  const isNormal = record.status === "Normal";

  return (
    <article
      data-record-card="MedicalReportCard"
      className="relative flex w-full min-w-0 flex-col justify-between rounded-[10px] border border-lilac-murmur bg-white p-[9px] md:p-[11px] lg:p-[12px] xl:p-[14px] min-h-[90px] md:min-h-[105px] lg:min-h-[118px] xl:min-h-[128px]"
    >
      {/* -------------------------------------------------------- Report Information -------------------------------------------------------- */}
      {/* Display the report file icon and details. */}
      <div className="flex min-w-0 items-center gap-2 sm:gap-3 md:gap-4 lg:gap-5 xl:gap-6">

        {/* Show the icon and background based on the file type. */}
        <div
          className={`flex shrink-0 items-center justify-center aspect-square h-[34px] md:h-[40px] lg:h-[44px] xl:h-[50px] rounded-[6px] ${
            isPdf ? "bg-blush-pink" : "bg-frost-blue"
          }`}
        >
          <img
            src={isPdf ? bloodTestIcon : chestXrayIcon}
            alt=""
            className="block h-[36px] w-auto max-w-full object-contain"
          />
        </div>

        {/* Display the report name, category, and upload details. */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 px-[6px]">

            {/* Display the report file name. */}
            <h3 className="min-w-0 truncate font-poppins font-medium text-[12px] md:text-[14px] lg:text-[16px] xl:text-[18px] leading-[1.5] text-black">
              {record.fileName}
            </h3>

            {/* Change the category color based on the file type. */}
            <span
              className={`inline-flex shrink-0 items-center justify-center rounded-[24px] p-[3px] px-[7px] md:p-[4px] md:px-[8px] xl:p-[6px] xl:px-[10px] font-lato font-normal text-[9px] md:text-[10px] xl:text-[12px] leading-[1.167] ${
                isPdf ? "bg-blush-pink text-whero-red" : "bg-ghost-blue text-azul"
              }`}
            >
              {record.category}
            </span>
          </div>

          {/* Display the upload date and provider name. */}
          <div className="mt-[4px] flex flex-wrap items-center gap-x-2.5 md:gap-x-[14px] xl:gap-x-[18px] gap-y-[3px] px-[6px] font-lato text-[9px] md:text-[10px] xl:text-[12px] leading-[1.167] text-black">
            <span className="font-medium">Uploaded on: {record.uploadedOn}</span>
            <span className="font-normal">Provider: {record.provider}</span>
          </div>
        </div>
      </div>

      {/* -------------------------------------------------------- Report Status and Actions -------------------------------------------------------- */}
      {/* Display the report status and available actions. */}
      <div className="mt-[5px] md:mt-[6px] xl:mt-[8px] border-t border-lilac-murmur pt-[5px] md:pt-[6px] xl:pt-[8px]">
        <div className="flex flex-col gap-[6px] sm:flex-row sm:items-center sm:justify-between sm:gap-[12px]">

          {/* Change the status color based on Normal or Abnormal. */}
          <span
            className={`inline-flex w-fit shrink-0 items-center justify-center rounded-[24px] p-[3px] px-[7px] md:p-[4px] md:px-[8px] xl:p-[6px] xl:px-[10px] font-lato font-normal text-[9px] md:text-[10px] xl:text-[12px] leading-[1.167] ${
              isNormal
                ? "bg-honeydew-green text-liberty-green"
                : "bg-ivory-yellow text-golden-yellow"
            }`}
          >
            {record.status}
          </span>

          {/* -------------------------------------------------------- Report Actions -------------------------------------------------------- */}
          {/* Display Share, Preview, Download, and Cancel actions. */}
          <div
            data-record-actions
            className="flex w-full min-w-0 flex-wrap items-center justify-end gap-x-[4px] gap-y-2 sm:w-auto sm:gap-x-3 xl:gap-x-4"
          >
            {/* Display the Share action. */}
            <Link
              to=""
              onClick={(event) => event.preventDefault()}
              className={`${actionClass} min-h-[32px] max-sm:min-h-[44px] gap-[6px] text-[12px] md:text-[13px] xl:text-[14px] leading-[1.2143] text-liberty-green`}
            >
              <img
                src={shareIcon}
                alt=""
                className="block h-[20px] w-[20px] shrink-0 object-contain"
              />
              <span>Share</span>
            </Link>

            {/* Display the Preview action. */}
            <Link
              to=""
              onClick={(event) => event.preventDefault()}
              className={`${actionClass} min-h-[30px] max-sm:min-h-[44px] gap-[10px] text-[10px] md:text-[11px] xl:text-[12px] leading-[1.1667] text-rainmaker`}
            >
              <img
                src={previewIcon}
                alt=""
                className="block h-[22px] w-[22px] shrink-0 object-contain"
              />
              <span>Preview</span>
            </Link>

            {/* Display the Download action. */}
            <Link
              to=""
              onClick={(event) => event.preventDefault()}
              className={`${actionClass} min-h-[30px] max-sm:min-h-[44px] gap-[10px] text-[10px] md:text-[11px] xl:text-[12px] leading-[1.1667] text-vivid-purple`}
            >
              <img
                src={purpleDownloadIcon}
                alt=""
                className="block h-[16px] w-[16px] shrink-0 object-contain"
              />
              <span>Download</span>
            </Link>

            {/* Display the Cancel action. */}
            <Link
              to=""
              onClick={(event) => event.preventDefault()}
              className={`${actionClass} min-h-[30px] max-sm:min-h-[44px] gap-[6px] text-[10px] md:text-[11px] xl:text-[12px] leading-[1.1667] text-whero-red`}
            >
              <img
                src={cancelIcon}
                alt=""
                className="block h-[18px] w-[18px] shrink-0 object-contain"
              />
              <span>Cancel</span>
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
};

export default MedicalReportCard;
