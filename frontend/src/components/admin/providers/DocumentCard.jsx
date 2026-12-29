
import pdfIcon from "../../../assets/icons/admin/pdf_icon.svg";

export const idProofDocuments = [
    { id: 1, name: "Adhaar_Card.pdf", uploadedOn: "22 Apr 2024" },
];

const DocumentCard = ({ name, uploadedOn, expiryDate, onView, onVerify }) => {
    return (
        <div className="flex w-full flex-col gap-3 rounded-[10px] border border-lilac-murmur bg-white p-3.5 768:flex-row 768:items-center 768:justify-between">
            <div className="flex w-full items-center gap-4 1024:gap-6">
                <div className="flex shrink-0 items-center justify-center rounded-md bg-blush-pink p-1.75">
                    <img src={pdfIcon} alt="" aria-hidden="true" className="size-9 object-contain" />
                </div>

                <div className="flex w-full flex-col gap-1">
                    <p className="font-poppins text-base font-medium text-black 1024:text-lg 1024:leading-[27px]">{name}</p>

                    <div className="flex w-full flex-wrap items-center gap-x-7.5 gap-y-1 font-lato text-xs text-black 1024:leading-[14px]">
                        <p className="font-medium">Uploaded on: {uploadedOn}</p>
                        {expiryDate && <p>Expiry Date: {expiryDate}</p>}
                    </div>
                </div>
            </div>

            <div className="flex w-full items-center gap-3 768:w-auto 768:shrink-0 1024:gap-3.5">
                <button
                    type="button"
                    onClick={onView}
                    className="whitespace-nowrap rounded-3xl border border-azul bg-white px-6.5 py-2 font-lato text-xs text-azul transition-opacity hover:opacity-80 1024:leading-[14px]"
                >
                    View
                </button>
                <button
                    type="button"
                    onClick={onVerify}
                    className="whitespace-nowrap rounded-3xl bg-dodger-blue px-3.75 py-2 font-lato text-xs text-white transition-opacity hover:opacity-80 1024:leading-[14px]"
                >
                    Verify Documents
                </button>
            </div>
        </div>
    );
};

export default DocumentCard;
