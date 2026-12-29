// Icons for report file types.
import folderIcon from "../../../assets/icons/doctor/folder.svg";
import imageIcon from "../../../assets/icons/doctor/images.svg";
import pdfIcon from "../../../assets/icons/doctor/pdf.svg";

// Icons for report actions.
import eyeIcon from "../../../assets/icons/doctor/iconoir_eye.svg";
import downloadIcon from "../../../assets/icons/doctor/Download.svg";

// Icon and background colour based on the report category.
const FILE_ICONS = {
    PDF: { src: pdfIcon, bg: "bg-blush-pink" },
    PNG: { src: imageIcon, bg: "bg-frost-blue" },
    JPG: { src: imageIcon, bg: "bg-frost-blue" },
    Lab: { src: pdfIcon, bg: "bg-blush-pink" },
    Imaging: { src: imageIcon, bg: "bg-frost-blue" },
    Other: { src: folderIcon, bg: "bg-blanched-almond" },
};

const TYPE_BADGES = {
    Lab: "bg-blush-pink text-whero-red",
    Imaging: "bg-ghost-blue text-royal-blue",
    Other: "bg-periwinkle-white text-royal-indigo",
};

const STATUS_BADGES = {
    Uploaded: "bg-ghost-blue text-royal-blue",
    Normal: "bg-pale-mint text-liberty-green",
    "Review Required": "bg-ivory-yellow text-golden-yellow",
};

const BADGE =
    "inline-flex min-h-[26px] items-center justify-center rounded-full px-2.5 py-1.5 font-lato text-[12px] font-normal leading-[14px]";

const ACTION =
    "inline-flex cursor-pointer items-center justify-center gap-2.5 rounded-[4px] px-1 py-1.5 font-lato text-[12px] font-normal leading-[14px] transition-colors hover:bg-child-of-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-biloxi-blue/40";

// Displays the details, status, and actions for one report.
const ReportCard = ({ report, onPreview, onDownload, onDelete, busy }) => {

    // Selects the icon according to the report category.
    const icon = FILE_ICONS[report.type] ?? FILE_ICONS.Other;

    return (
        <article className="flex min-w-0 flex-col gap-[10px] rounded-[10px] border border-lilac-murmur bg-white p-[14px] 2xl:min-h-[126px]">
            {/* Report icon, name, upload details, and category. */}
            <div className="flex min-w-0 items-center gap-4 2xl:gap-6">
                <span className={`flex h-[50px] w-[50px] shrink-0 items-center justify-center rounded-[6px] ${icon.bg}`}>
                    <img src={icon.src} alt="" aria-hidden="true" className="h-9 w-9 object-contain" />
                </span>

                <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-4 gap-y-1 px-1.5">
                        <h3 className="min-w-0 break-words font-poppins text-base font-medium leading-[27px] text-black 2xl:text-[18px]">
                            {report.name}
                        </h3>
                        <span className={`${BADGE} ${TYPE_BADGES[report.type] ?? TYPE_BADGES.Other}`}>
                            {report.type}
                        </span>
                    </div>

                    {/* Existing report metadata, placed beneath the filename. */}
                    <div className="flex flex-wrap items-center gap-x-[18px] gap-y-1 px-1.5 font-lato text-[12px] font-normal leading-[14px] text-black">
                        <span>Uploaded on: <span className="font-medium">{report.uploadedOn}</span></span>
                        <span>Provider: <span className="font-medium">{report.provider}</span></span>
                    </div>
                </div>
            </div>

            {/* Divider between report details and footer. */}
            <hr className="w-full border-0 border-t border-lilac-murmur" />

            <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                <span className={`${BADGE} ${STATUS_BADGES[report.status] ?? STATUS_BADGES.Normal}`}>
                    {report.status}
                </span>

                <div className="flex items-center gap-2">
                    <button type="button" onClick={() => onPreview(report)} aria-label={`Preview ${report.name}`} className={`${ACTION} text-rainmaker`}>
                        <img src={eyeIcon} alt="" aria-hidden="true" className="h-[18px] w-[18px] shrink-0 object-contain" />
                        Preview
                    </button>
                    <button type="button" onClick={() => onDownload(report)} aria-label={`Download ${report.name}`} className={`${ACTION} text-vivid-purple`}>
                        <img src={downloadIcon} alt="" aria-hidden="true" className="h-[18px] w-[18px] shrink-0 object-contain" />
                        Download
                    </button>
                    <button type="button" disabled={busy} onClick={() => onDelete(report)}
                        aria-label={`Delete ${report.name}`} className={`${ACTION} text-red-700`}>Delete</button>
                </div>
            </div>
        </article>
    );
};

export default ReportCard;
