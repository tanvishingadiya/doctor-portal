import { Link } from "react-router-dom";
import { useState } from "react";
import pdfIcon from "../../../assets/icons/doctor/pdf.svg";
import imageIcon from "../../../assets/icons/doctor/images.svg";
import folderIcon from "../../../assets/icons/doctor/folder.svg";
import eyeIcon from "../../../assets/icons/doctor/iconoir_eye.svg";
import downloadIcon from "../../../assets/icons/doctor/Download.svg";
import { downloadLabReport } from "../../../services/doctor/prescriptionService";
export const LAB_CATEGORY_STYLES = {
    Lab: "bg-blush-pink text-whero-red",
    Imaging: "bg-ghost-blue text-azul",
    Other: "bg-periwinkle-white text-royal-indigo",
};
export const LAB_RESULT_STYLES = {
    Normal: "bg-pale-mint text-liberty-green",
    "Review Required": "bg-ivory-yellow text-golden-yellow",
    Pending: "bg-periwinkle-white text-royal-indigo",
};

const FILE_ICONS = { pdf: pdfIcon, image: imageIcon, folder: folderIcon };
const FILE_BACKGROUNDS = { pdf: "bg-blush-pink", image: "bg-frost-blue", folder: "bg-blanched-almond" };

const lato12 = "font-lato text-xs leading-[14px]";


const LabOrderCard = ({ order, trackPath, reportPath }) => {
    const [downloadError, setDownloadError] = useState("");
    const title = order.fileName ?? order.test;
    const dateLabel = order.reportReady ? `Uploaded on: ${order.uploadedOn}` : `Ordered on: ${order.orderDate}`;
    const handleDownload = async () => {
        setDownloadError("");
        try { await downloadLabReport(order.id); }
        catch (error) { setDownloadError(error.message || "Could not download report."); }
    };

    return (
        <article className="flex w-full flex-col gap-2.5 rounded-[10px] border border-lilac-murmur bg-white p-3.5">
            <div className="flex w-full items-center gap-5">
                <div className={`flex h-[50px] w-[50px] shrink-0 items-center justify-center rounded-[6px] ${FILE_BACKGROUNDS[order.icon]}`}>
                    <img src={FILE_ICONS[order.icon]} alt="" className="h-9 w-9 object-contain" />
                </div>

                <div className="flex w-full flex-1 flex-col gap-1">
                    <div className="flex items-center justify-between gap-4">
                        <Link to={trackPath} className="cursor-pointer truncate font-poppins text-lg font-medium text-black hover:text-biloxi-blue hover:underline">
                            {title}
                        </Link>
                        <span className={`flex h-[26px] min-w-[70px] shrink-0 items-center justify-center rounded-3xl px-2.5 ${lato12} ${LAB_CATEGORY_STYLES[order.category]}`}>
                            {order.category}
                        </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-[18px]">
                        <span className={`${lato12} font-medium text-black`}>{dateLabel}</span>
                        <span className={`${lato12} text-black`}>Provider: {order.provider}</span>
                    </div>
                </div>
            </div>

            <div className="flex w-full flex-col gap-2">
                <div className="h-0 w-full border-t-[0.5px] border-lilac-murmur" />

                <div className="flex min-h-[30px] w-full items-center justify-between gap-5">
                    <span className={`flex h-[26px] items-center justify-center rounded-3xl px-2.5 ${lato12} ${LAB_RESULT_STYLES[order.result]}`}>
                        {order.result}
                    </span>

                    <div className="flex items-center justify-end gap-2">
                        <Link
                            to={reportPath}
                            className={`flex h-[30px] cursor-pointer items-center justify-center gap-2.5 rounded px-3 ${lato12} text-rainmaker hover:bg-child-of-light`}
                        >
                            <img src={eyeIcon} alt="" className="h-[18px] w-[18px] object-contain" />
                            Preview
                        </Link>

                        <button
                            type="button"
                            disabled={!order.reportReady}
                            onClick={handleDownload}
                            className={`flex h-[30px] cursor-pointer items-center justify-center gap-2.5 rounded px-3 ${lato12} text-vivid-purple hover:bg-lavender-haze disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent`}
                        >
                            <img src={downloadIcon} alt="" className="h-[18px] w-[18px] object-contain" />
                            Download
                        </button>
                    </div>
                </div>
            </div>
            {downloadError && <p role="alert" className="m-0 text-right font-lato text-xs text-red-700">{downloadError}</p>}
        </article>
    );
};

export default LabOrderCard;
