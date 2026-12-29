// -------------------------------------------------------- All imports ----------------------------------------------------//
import Modal from "./Modal";
import uploadCloudIcon from "../../../assets/icons/admin/upload_cloud_icon.svg";

const DocumentPreviewModal = ({ title, showActions = false, onClose, onApprove, onReject }) => {
    return (
        // Figma: card 792px wide (about 45% of a 1745px screen, 41.25% of 1920), padding 28px 24px
        <Modal onClose={onClose} className="px-4 py-5 768:w-[80%] 1024:w-[45%] 1024:px-6 1024:py-7 1920:w-[41.25%]">
            {/* Figma: 20px gap between the title and the preview block */}
            <div className="flex w-full flex-col gap-5">
                {/* ----------------------------------------------- Title ----------------------------------------------- */}

                <h2 className="font-poppins text-lg font-medium tracking-[-0.154px] text-lacquered-liquorice 1024:text-[20px] 1024:leading-[20px]">
                    {title}
                </h2>

                {/* ----------------------------------------------- Preview and Buttons ----------------------------------------------- */}

                {/* Figma: 12px gap between the preview box and the buttons */}
                <div className="flex w-full flex-col gap-3">
                    {/* Frontend only: no real file is loaded yet, so this shows the placeholder from Figma.
                        Figma height is 334px: it comes from the padding (about 114px above and below the content) */}
                    <div className="flex w-full flex-col items-center justify-center gap-4 rounded-[5px] border-[1.5px] border-dashed border-aruba-aqua bg-white-porcelain px-4 py-16 1024:py-28.5">
                        <img src={uploadCloudIcon} alt="" aria-hidden="true" className="w-10 object-contain" />
                        <p className="font-lato text-base text-ground-truth 1024:text-[18px] 1024:leading-[22px]">.jpg, .png, .pdf</p>
                        <p className="font-lato text-lg font-medium text-goblin 1024:text-[20px] 1024:leading-[24px]">Preview Document</p>
                    </div>

                    {/* Reject and Approve: only for Verify Documents. Figma: gap 20px, height 50px (10px + 30px line + 10px) */}
                    {showActions && (
                        <div className="flex w-full items-center justify-end gap-5">
                            <button
                                type="button"
                                onClick={onReject}
                                className="rounded-[15px] bg-whero-red px-5 py-2.5 font-poppins text-base text-white transition-opacity hover:opacity-80 1024:text-[20px] 1024:leading-[30px]"
                            >
                                Reject
                            </button>
                            <button
                                type="button"
                                onClick={onApprove}
                                className="rounded-[15px] bg-liberty-green px-5 py-2.5 font-poppins text-base font-medium text-white transition-opacity hover:opacity-80 1024:text-[20px] 1024:leading-[30px]"
                            >
                                Approve
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </Modal>
    );
};

export default DocumentPreviewModal;