// -------------------------------------------------------- All imports ----------------------------------------------------//
import FormButton from "../../auth/doctor/FormButton";
import bellAlertIcon from "../../../assets/icons/admin/bell_alert.svg";

const SendNotificationModal = ({ onCancel, onConfirm }) => {
    return (
        // Overlay
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            {/* Figma: 580px wide (30.2% of 1920), padding 64px 62px, radius 12px */}
            <div role="dialog" aria-modal="true" aria-label="Send Notification" className="flex w-full flex-col items-center justify-center rounded-xl bg-white px-6 py-10 768:w-[70%] 768:px-15.5 768:py-16 1024:w-[40%] 1920:w-[30.2%]">
                <div className="flex w-full flex-col items-center gap-3">
                    {/* Figma: 132px bell icon (29% of the 456px content), #F59E0B */}
                    <img src={bellAlertIcon} alt="" aria-hidden="true" className="w-[29%] object-contain" />

                    {/* Figma: Lato 700 32px */}
                    <h2 className="w-full text-center font-lato text-[32px] font-bold text-black">Send Notification</h2>

                    {/* Figma: Lato italic 18px, #6B7280 */}
                    <p className="w-full text-center font-lato text-lg italic text-cool-gray">Are you sure you want to send this notification?</p>

                    {/* Figma: gap 20px between the buttons */}
                    <div className="flex flex-wrap items-center justify-center gap-5">
                        <FormButton
                            type="button"
                            variant="solid"
                            fullWidth={false}
                            onClick={onCancel}
                            className="rounded-[15px] border-0! bg-lilac-murmur! px-5.75 py-2.5 font-poppins text-xl font-normal text-black! hover:bg-lilac-murmur! hover:text-black!"
                        >
                            Cancel
                        </FormButton>

                        <FormButton
                            type="button"
                            variant="solid"
                            fullWidth={false}
                            onClick={onConfirm}
                            className="rounded-[15px] border-2 border-laughing-orange bg-biloxi-blue px-5 py-2.5 font-poppins text-xl font-normal text-white hover:bg-biloxi-blue!"
                        >
                            Send Notification
                        </FormButton>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SendNotificationModal;