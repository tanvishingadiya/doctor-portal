
// -------------------------------------------------------- All Imports -------------------------------------------------------- //

// Import the doctor's profile image.
import doctorPriya from "../../../assets/icons/patient/records_image/doctor_photo.png";

// Import icons for lab order actions.
import viewLabInstructionsIcon from "../../../assets/icons/patient/viewlabinstructions_icon.svg";
import viewIcon from "../../../assets/icons/patient/view_icon.svg";
import downloadIcon from "../../../assets/icons/patient/download_icon.svg";
import rescheduleIcon from "../../../assets/icons/patient/reschedule_icon.svg";

// -------------------------------------------------------- Common Styles -------------------------------------------------------- //

// Common styling for all lab order actions.
const actionClass =
  "inline-flex w-auto max-w-full shrink-0 items-center justify-center gap-0.5 rounded-[4px] p-[6px] px-[2px] font-lato font-normal text-[12px] sm:gap-1 md:gap-1.5 md:text-[13px] xl:text-[14px] leading-[1.2143] text-center whitespace-nowrap cursor-pointer";

// Shared styling for the lab order status badge.
const statusBadgeClass =
  "inline-flex w-fit max-w-full shrink-0 items-center justify-center rounded-[24px] px-[6px] py-[3px] font-lato text-[12px] font-normal leading-[14px] md:px-[8px] lg:py-[4px] xl:px-[10px] xl:py-[6px]";

// Set the badge color for each lab order status.
const statusColorClasses = {
  Completed: "bg-honeydew-green text-welsh-green",
  Upcoming: "bg-orochimaru text-overcast-concrete",
  Current: "bg-pastel-blue text-azul",
};

// -------------------------------------------------------- Lab Order Card Component -------------------------------------------------------- //

const LabOrderCard = ({ record }) => {

  return (
    <article
      data-record-card="LabOrderCard"
      className="flex h-auto w-full min-w-0 flex-col justify-start rounded-[10px] border border-lilac-murmur bg-white p-[10px] md:p-[12px] xl:p-[14px]"
    >
      {/* -------------------------------------------------------- Doctor Information -------------------------------------------------------- */}

      {/* Display the doctor's image, name, status, package, and date. */}
      <div className="flex min-w-0 items-center gap-2 sm:gap-3 md:gap-4 lg:gap-5 xl:gap-6">

        {/* Display the doctor's profile image. */}
        <div className="flex h-[46px] shrink-0 aspect-square items-center justify-center overflow-hidden rounded-full bg-soft-beige md:h-[54px] lg:h-[60px] xl:h-[66px]">
          <img
            src={doctorPriya}
            alt={record.doctor}
            className="h-full w-full object-cover"
          />
        </div>

        {/* Display the doctor's details. */}
        <div className="min-w-0 flex-1">

          {/* Display the doctor's name and lab order status. */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-[4px] xl:px-[6px]">
            <h3 className="min-w-0 break-words font-poppins text-[16px] font-medium leading-[1.5] text-black lg:text-[17px] xl:text-[18px]">
              {record.doctor}
            </h3>

            {/* Keep the desktop status beside the doctor's name. */}
            <span className={`${statusBadgeClass} hidden xl:inline-flex ${statusColorClasses[record.status] ?? "bg-pastel-blue text-azul"}`}>
              {record.status}
            </span>
          </div>

          {/* Display the lab test package name. */}
          <div className="mt-[4px] w-fit max-w-full rounded-[4px] bg-bellflower-blue px-[4px] py-[2px] xl:w-[38.9%]">
            <p className="break-words font-lato text-[14px] font-normal leading-[1.1875] text-dim-grey md:text-[15px] xl:text-[16px]">
              {record.package}
            </p>
          </div>

          {/* Display the lab order date. */}
          <div className="mt-[4px] flex min-w-0 items-center justify-between gap-2 px-[4px] xl:px-[6px]">
            <p className="min-w-0 truncate py-[2px] font-lato text-[14px] font-normal leading-[1.1875] text-dim-grey md:text-[15px] xl:text-[16px]">
              {record.date}
            </p>

            {/* Place the mobile status on the date row instead of below the name. */}
            <span className={`${statusBadgeClass} xl:hidden ${statusColorClasses[record.status] ?? "bg-pastel-blue text-azul"}`}>
              {record.status}
            </span>
          </div>
        </div>
      </div>

      {/* -------------------------------------------------------- Lab Details and Actions -------------------------------------------------------- */}

      {/* Display lab information and available actions. */}
      <div className="mt-[10px] border-t border-lilac-murmur pt-[5px] lg:pt-[6px] xl:pt-[8px]">

        {/* Display the lab name and sample collection details. */}
        <div className="flex flex-col items-start gap-1 font-lato text-[14px] font-normal leading-[17px] text-dim-grey lg:gap-1.5 xl:gap-2">

          {/* Display the lab name. */}
          <p className="min-w-0 break-words">
            Lab:{" "}
            <span className="text-azul">
              {record.lab}
            </span>
          </p>

          {/* Display the sample collection details. */}
          <p className="min-w-0 break-words">
            Sample:{" "}
            <span className="text-vivid-purple">
              {record.sample}
            </span>
          </p>
        </div>

        {/* -------------------------------------------------------- Lab Order Actions -------------------------------------------------------- */}

        {/* Display available actions and wrap them when space is limited. */}
        <div
          data-record-actions
          className="mt-[8px] flex w-full min-w-0 flex-wrap items-center justify-start gap-x-1 gap-y-1 sm:justify-end sm:gap-x-4 xl:gap-x-5"
        >
          {/* Show View Lab Instructions if the action is available. */}
          {record.actions?.includes("instructions") && (
            <span
              data-record-action="instructions"
              className={`${actionClass} min-h-[32px] text-vivid-purple`}
            >
              <img
                src={viewLabInstructionsIcon}
                alt=""
                className="block h-[20px] w-auto shrink-0 object-contain"
              />
              <span>View Lab Instructions</span>
            </span>
          )}

          {/* Show View Details if the action is available. */}
          {record.actions?.includes("details") && (
            <span
              data-record-action="details"
              className={`${actionClass} min-h-[32px] text-azul`}
            >
              <img
                src={viewIcon}
                alt=""
                className="block h-[16px] w-auto shrink-0 object-contain"
              />
              <span>View Details</span>
            </span>
          )}

          {/* Show Download if the action is available. */}
          {record.actions?.includes("download") && (
            <span
              data-record-action="download"
              className={`${actionClass} min-h-[32px] text-cool-gray`}
            >
              <img
                src={downloadIcon}
                alt=""
                className="block h-[23px] w-auto shrink-0 object-contain"
              />
              <span>Download</span>
            </span>
          )}

          {/* Show Reschedule if the action is available. */}
          {record.actions?.includes("reschedule") && (
            <span
              data-record-action="reschedule"
              className={`${actionClass} min-h-[32px] text-liberty-green`}
            >
              <img
                src={rescheduleIcon}
                alt=""
                className="block h-[18px] w-auto shrink-0 object-contain"
              />
              <span>Reschedule</span>
            </span>
          )}
        </div>
      </div>
    </article>
  );
};

export default LabOrderCard;
