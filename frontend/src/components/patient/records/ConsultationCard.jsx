
// -------------------------------------------------------- All Imports -------------------------------------------------------- //
import { useState, useEffect, useRef } from "react";

// Import the doctor's profile image.
import doctorPriya from "../../../assets/icons/patient/records_image/doctor_photo.png";

// Import icons for consultation actions.
import viewIcon from "../../../assets/icons/patient/view_icon.svg";
import downloadIcon from "../../../assets/icons/patient/download_icon.svg";
import shareIcon from "../../../assets/icons/patient/share_icon.svg";
import descriptionIcon from "../../../assets/icons/patient/description_document.svg";

// Import icons for the Share popup.
import emailIcon from "../../../assets/icons/patient/email_icon.svg";
import chatIcon from "../../../assets/icons/patient/chat_icon.svg";
import ccrIcon from "../../../assets/icons/patient/ccr_icon.svg";

// -------------------------------------------------------- Common Styles -------------------------------------------------------- //
// Common styling for View Details, Download, and Share actions.
const actionClass =
  "inline-flex min-h-[32px] shrink-0 items-center justify-center whitespace-nowrap rounded-[4px] px-[2px] py-[6px] font-lato text-[12px] font-normal leading-[17px] cursor-pointer @min-[340px]/record-card:text-[12px] @min-[440px]/record-card:text-[14px]";

// -------------------------------------------------------- Consultation Card Component -------------------------------------------------------- //
const ConsultationCard = ({ record }) => {
  // -------------------------------------------------------- All States and Refs -------------------------------------------------------- //
  // Track whether the Share popup is open.
  const [showShareMenu, setShowShareMenu] = useState(false);

  // Reference the Share area to detect clicks outside it.
  const shareMenuRef = useRef(null);

  // -------------------------------------------------------- Event Handlers -------------------------------------------------------- //
  // Open or close the Share popup.
  const toggleShareMenu = () => {
    setShowShareMenu((previous) => !previous);
  };

  // -------------------------------------------------------- useEffect -------------------------------------------------------- //
  // Close the Share popup when the user clicks outside it.
  useEffect(() => {
    if (!showShareMenu) return;

    const handleOutsideClick = (event) => {
      if (!shareMenuRef.current?.contains(event.target)) {
        setShowShareMenu(false);
      }
    };

    // Listen for mouse clicks outside the Share area.
    document.addEventListener("mousedown", handleOutsideClick);

    // Remove the event listener when the popup closes or the component unmounts.
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, [showShareMenu]);

  return (
    <article
      data-record-card="ConsultationCard"
      className={`@container/record-card relative flex w-full min-w-0 flex-col justify-between rounded-[10px] border border-lilac-murmur bg-white p-[10px] md:p-[12px] xl:p-[14px] ${
        showShareMenu ? "z-20" : "z-0"
      }`}
    >
      {/* -------------------------------------------------------- Doctor Information -------------------------------------------------------- */}
      {/* Display the doctor's profile and consultation details. */}
      <div className="flex min-w-0 items-center gap-2 sm:gap-3 md:gap-4 lg:gap-5 xl:gap-6">

        {/* Display the doctor's profile image. */}
        <div className="flex h-[46px] shrink-0 aspect-square items-center justify-center overflow-hidden rounded-full bg-soft-beige md:h-[54px] lg:h-[60px] xl:h-[66px]">
          <img
            src={doctorPriya}
            alt={record.doctor}
            className="h-full w-full object-cover"
          />
        </div>

        {/* Display the doctor's name, status, specialty, and date. */}
        <div className="min-w-0 flex-1">

          {/* Display the doctor's name and consultation status. */}
          <div className="flex min-w-0 items-center justify-between gap-1.5 px-[4px] xl:px-[6px]">
            <h3 className="min-w-0 flex-1 truncate font-poppins text-[16px] font-medium leading-[1.5] text-black lg:text-[17px] xl:text-[18px]">
              {record.doctor}
            </h3>

            <span className="inline-flex w-fit shrink-0 items-center justify-center rounded-[24px] bg-honeydew-green px-[6px] py-[3px] font-lato text-[12px] font-normal leading-[14px] text-welsh-green md:px-[8px] lg:py-[4px] xl:px-[10px] xl:py-[6px]">
              {record.status}
            </span>
          </div>

          {/* Display the doctor's specialty. */}
          <div className="mt-[4px] w-[clamp(9rem,12.083vw,14.5rem)] max-w-full rounded-[4px] bg-periwinkle-white px-[4px] py-[2px]">
            <p className="truncate font-lato text-[14px] font-normal leading-[1.1875] text-byzantine-night-blue md:text-[15px] xl:text-[16px]">
              {record.specialty}
            </p>
          </div>

          {/* Display the consultation date. */}
          <p className="mt-[4px] truncate px-[4px] py-[2px] font-lato text-[14px] font-normal leading-[1.1875] text-dim-grey md:text-[15px] xl:text-[16px]">
            {record.date}
          </p>
        </div>
      </div>

      {/* -------------------------------------------------------- Consultation Details and Actions -------------------------------------------------------- */}
      {/* Display the consultation description and available actions. */}
      <div className="mt-[10px] border-t border-lilac-murmur pt-[5px] lg:pt-[6px] xl:pt-[8px]">

        {/* Display the consultation description with its icon. */}
        <div className="flex min-w-0 items-start gap-1.5 font-lato text-[12px] font-normal leading-[1.2143] text-dim-grey md:text-[13px] xl:text-[14px]">
          <img
            src={descriptionIcon}
            alt=""
            className="block h-[16px] shrink-0 object-contain"
          />

          <span className="min-w-0 break-words">
            {record.description}
          </span>
        </div>

        {/* -------------------------------------------------------- Consultation Actions -------------------------------------------------------- */}
        {/* Display View Details, Download, and Share in one row. */}
        <div
          data-record-actions
          className="mt-[8px] flex w-full min-w-0 flex-nowrap items-center justify-between gap-[4px] @min-[440px]/record-card:justify-end @min-[440px]/record-card:gap-[8px]"
        >

          {/* Show View Details . */}
          <span
            className={`${actionClass} gap-[4px] text-azul @min-[440px]/record-card:gap-[10px]`}
          >
            <img
              src={viewIcon}
              alt=""
              className="block h-[20px] w-[20px] shrink-0 object-contain"
            />

            <span className="@max-[210px]/record-card:sr-only">
              View Details
            </span>
          </span>

          {/* Show Download . */}
          <span
            className={`${actionClass} gap-[4px] text-cool-gray @min-[440px]/record-card:gap-[10px]`}
          >
            <img
              src={downloadIcon}
              alt=""
              className="block h-[20px] w-[20px] shrink-0 object-contain"
            />

            <span className="@max-[210px]/record-card:sr-only">
              Download
            </span>
          </span>

          {/* -------------------------------------------------------- Share Action and Popup -------------------------------------------------------- */}
          {/* Keep the Share action and popup inside the same container. */}
          <div
            ref={shareMenuRef}
            className="relative inline-flex min-w-0 shrink-0 justify-center"
          >
            {/* Open or close Share using mouse clicks or keyboard keys. */}
            <span
              role="button"
              tabIndex={0}
              aria-label="Share consultation"
              aria-expanded={showShareMenu}
              aria-haspopup="true"
              onClick={toggleShareMenu}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  toggleShareMenu();
                }
              }}
              className={`${actionClass} gap-[4px] text-liberty-green cursor-pointer @min-[440px]/record-card:gap-[6px]`}
            >
              <img
                src={shareIcon}
                alt=""
                className="block h-[20px] w-[20px] shrink-0 object-contain"
              />

              <span className="@max-[210px]/record-card:sr-only">
                Share
              </span>
            </span>

            {/* -------------------------------------------------------- Share Popup Options -------------------------------------------------------- */}
            {/* Display the sharing options when the Share popup is open. */}
            {showShareMenu && (
              <div className="absolute top-full right-0 z-50 mt-[2px] flex min-h-[130px] w-max max-w-[calc(100vw-2rem)] flex-col items-start justify-center gap-3 rounded-[12px] bg-white px-[20px] py-[18px]">

                {/* Display the Email sharing option. */}
                <div className="flex min-h-[22px] items-center gap-2.5 font-lato text-[18px] font-normal leading-[22px] text-azul cursor-pointer">
                  <img
                    src={emailIcon}
                    alt=""
                    className="block h-[20px] w-[20px] shrink-0 object-contain"
                  />
                  Email
                </div>

                {/* Display the Chat sharing option. */}
                <div className="flex min-h-[24px] items-center gap-2.5 font-lato text-[20px] font-normal leading-[24px] text-azul cursor-pointer">
                  <img
                    src={chatIcon}
                    alt=""
                    className="block h-[20px] w-[20px] shrink-0 object-contain"
                  />
                  Chat
                </div>

                {/* Display the CCR sharing option. */}
                <div className="flex min-h-[24px] items-center gap-2.5 font-lato text-[20px] font-normal leading-[24px] text-azul cursor-pointer">
                  <img
                    src={ccrIcon}
                    alt=""
                    className="block h-[20px] w-[20px] shrink-0 object-contain"
                  />
                  CCR
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};

export default ConsultationCard;
