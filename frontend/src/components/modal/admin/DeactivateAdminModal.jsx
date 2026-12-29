import suspendIcon from "../../../assets/icons/admin/suspend_circle.svg";
import { deactivateAdminContent } from "../../../data/admin/AdminUsersData";

const DeactivateAdminModal = ({ onClose, onConfirm }) => {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="flex w-full flex-col items-center gap-3 rounded-xl bg-white px-6 py-8 768:w-[70%] 768:px-15.5 768:py-12.5 1024:w-[45%] 1920:w-[30.2%]">
                {/* ----------------------------------------------- Icon and text ----------------------------------------------- */}

                <img src={suspendIcon} alt="" className="w-24 768:w-33" />

                <h2 className="w-full text-center font-lato text-2xl font-bold text-black 768:text-[32px] 768:leading-[38px]">{deactivateAdminContent?.title}</h2>

                <p className="w-full text-center font-lato text-sm italic text-cool-gray 768:text-lg 768:leading-[22px]">{deactivateAdminContent?.text}</p>

                {/* ----------------------------------------------- Buttons ----------------------------------------------- */}

                <div className="flex w-full flex-wrap items-center justify-center gap-3 768:gap-5">
                    <button
                        type="button"
                        onClick={() => onClose?.()}
                        className="cursor-pointer rounded-[15px] border border-orochimaru bg-lilac-murmur px-5 py-2 font-poppins text-base text-black 768:py-2.25 768:text-xl 768:leading-[30px]"
                    >
                        {deactivateAdminContent?.cancelLabel}
                    </button>
                    <button
                        type="button"
                        onClick={() => onConfirm?.()}
                        className="cursor-pointer rounded-[15px] border border-abbey-pink bg-whero-red px-5 py-2 font-poppins text-base text-white 768:px-10 768:py-2.25 768:text-xl 768:leading-[30px]"
                    >
                        {deactivateAdminContent?.confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default DeactivateAdminModal;