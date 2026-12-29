
 // -------------------------------------------------------- All Imports -------------------------------------------------------- //
import { useState } from "react";
import { Link } from "react-router-dom";

// Import icons for record actions.
import uploadIcon from "../../../assets/icons/patient/upload_icon.svg";
import importIcon from "../../../assets/icons/patient/import_icon.svg";

// Import the Upload Report modal.
import UploadReportModal from "../../modal/UploadReportModal";

// -------------------------------------------------------- Common Styles -------------------------------------------------------- //

// Common styling for all record actions.
const actionClass =
  "inline-flex box-border w-full min-w-0 sm:w-auto shrink-0 min-h-[44px] sm:min-h-[46px] lg:min-h-[48px] 2xl:min-h-[50px] min-[1800px]:min-h-[52px] items-center justify-center whitespace-nowrap gap-1.5 sm:gap-2 xl:gap-[9px] min-[1800px]:gap-2.5 rounded-[8px] sm:rounded-[10px] xl:rounded-[12px] min-[1800px]:rounded-[14px] border border-bellflower-blue bg-white px-[10px] lg:px-[12px] min-[1800px]:px-[14px] font-poppins font-normal text-[12px] sm:text-[14px] lg:text-[15px] min-[1800px]:text-[16px] leading-[1.5] text-azul cursor-pointer transition-colors hover:bg-wash-me focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azul";

// Common styling for action icons.
const iconClass = "block h-[20px] w-auto shrink-0 object-contain";

// -------------------------------------------------------- Records Actions Component -------------------------------------------------------- //

const RecordsActions = ({ onMedicalHistory }) => {
  // Track whether the Upload Report modal is open.
  const [showUpload, setShowUpload] = useState(false);

  // Store the saved report draft for the current session.
  const [savedReport, setSavedReport] = useState(null);

  // -------------------------------------------------------- JSX -------------------------------------------------------- //

  return (
    <div className="flex w-full min-w-0 flex-wrap items-center justify-between gap-2 sm:justify-end sm:gap-2.5 lg:gap-3 min-[1800px]:gap-4">

      {/* -------------------------------------------------------- Medical History -------------------------------------------------------- */}
      {/* Open the Medical History section when clicked. */}
      <Link
        to="."
        onClick={(event) => {
          event.preventDefault();
          onMedicalHistory?.();
        }}
        className={`${actionClass} basis-[48%] grow sm:basis-auto sm:grow-0`}
      >
        Medical History
      </Link>

      {/* -------------------------------------------------------- Upload Report -------------------------------------------------------- */}
      {/* Open the Upload Report modal when clicked. */}
      <button
        type="button"
        onClick={() => setShowUpload(true)}
        className={`${actionClass} basis-[48%] grow sm:basis-auto sm:grow-0`}
      >
        <img src={uploadIcon} alt="" className={iconClass} />
        <span>Upload Report</span>
      </button>

      {/* -------------------------------------------------------- Import Data -------------------------------------------------------- */}
      {/* Display the Import Data action with its icon. */}
      <span className={`${actionClass} basis-full sm:basis-auto`}>
        <img src={importIcon} alt="" className={iconClass} />
        <span>Import Data</span>
      </span>

      {/* -------------------------------------------------------- Saved Report Confirmation -------------------------------------------------------- */}
      {/* Show the saved report file name when a draft is available. */}
      {savedReport && (
        <p
          role="status"
          className="w-full basis-full text-right font-lato font-normal text-[12px] text-gray-navy"
        >
          Draft saved for this session: {savedReport.file.name}
        </p>
      )}

      {/* -------------------------------------------------------- Upload Report Modal -------------------------------------------------------- */}
      {/* Display the modal and handle closing or saving the report. */}
      {showUpload && (
        <UploadReportModal
          onClose={() => setShowUpload(false)}
          onSave={setSavedReport}
        />
      )}
    </div>
  );
};

export default RecordsActions;
