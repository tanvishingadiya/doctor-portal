import pdfIcon from "../../../../assets/icons/patient/bloodtest_icon.svg";
import imageIcon from "../../../../assets/icons/doctor/images.svg";
import previewIcon from "../../../../assets/icons/patient/preview_icon.svg";
import downloadIcon from "../../../../assets/icons/patient/download_icon.svg";
import ShareOptionsButton from "./ShareOptionsButton";
/* Attachment card */
const kindStyle = {
  pdf: {
    icon: pdfIcon,
    box: "bg-placebo-red",
    tag: "bg-blush-pink text-whero-red",
  },
  image: {
    icon: imageIcon,
    box: "bg-frost-blue",
    tag: "bg-ghost-blue text-azul",
  },
};

const actionBtn =
  "inline-flex items-center gap-[10px] whitespace-nowrap rounded-[4px] px-[2px] py-[6px] font-lato text-[12px] leading-[14px] hover:opacity-70";

const AttachmentCard = ({ file }) => {
  // File kind controls the preview tile and file-type badge.
  const style = kindStyle[file.kind];

  return (
    <div className="w-full min-w-0 rounded-[10px] border border-lilac-murmur bg-white p-[14px]">
      <div className="flex items-center gap-4 sm:gap-6">
        <div
          className={`flex h-[77px] w-[77px] shrink-0 items-center justify-center rounded-[8px] ${style.box}`}
        >
          <img src={style.icon} alt="" className="h-[42px] w-[42px]" />
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex flex-wrap items-center justify-between gap-x-7 gap-y-1 px-1.5">
            <p className="truncate font-poppins text-[16px] font-medium leading-6 text-black sm:text-[18px] sm:leading-[27px]">
              {file.name}
            </p>
            <span
              className={`rounded-full px-[10px] py-[6px] font-lato text-[12px] leading-[14px] ${style.tag}`}
            >
              {file.tag}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-[18px] gap-y-1 px-1.5 font-lato text-[12px] leading-[14px] text-black">
            <span className="font-medium">Uploaded on: {file.uploadedOn}</span>
            <span>Provider: {file.provider}</span>
          </div>
        </div>
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-end gap-x-5 gap-y-1 border-t-[0.5px] border-lilac-murmur pt-2">
        <ShareOptionsButton className={`${actionBtn} gap-[6px] text-liberty-green`} />

        <button type="button" className={`${actionBtn} text-rainmaker`}>
          <img src={previewIcon} alt="" className="h-[18px] w-[18px] shrink-0" />
          Preview
        </button>

        <button type="button" className={`${actionBtn} text-vivid-purple`}>
          <img src={downloadIcon} alt="" className="h-[18px] w-[18px] shrink-0" />
          Download
        </button>
      </div>
    </div>
  );
};

export default AttachmentCard;
