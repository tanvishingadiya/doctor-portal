//---------------------Imports----------------//
import profileChevronRightIcon from "../../../assets/icons/doctor/profile_chevron_right.svg";

//---------------------Document Accordion----------------//
const DocumentAccordion = ({ title, onUpload }) => {
  const uploadLabel = `Upload ${title}`;

  return (
    <button
      type="button"
      onClick={onUpload}
      aria-label={uploadLabel}
      title={uploadLabel}
      className="flex min-h-[75px] w-full cursor-pointer items-center justify-between gap-3 rounded-[10px] border border-american-glory bg-white px-4 text-left shadow-profile-card transition-colors hover:border-adalyn hover:bg-bright-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-biloxi-blue 640:px-5 1024:max-w-[1385px]"
    >
      <div className="flex-1 py-4">
        <p className="font-lato text-sm font-medium text-black 640:text-lg 640:leading-[22px]">
          {title}
        </p>
      </div>

      <img
        src={profileChevronRightIcon}
        alt=""
        className="h-[24px] w-[24px] shrink-0 640:h-[30px] 640:w-[30px]"
      />
    </button>
  );
};

export default DocumentAccordion;
