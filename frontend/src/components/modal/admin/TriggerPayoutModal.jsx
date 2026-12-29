// -------------------------------------------------------- All imports ----------------------------------------------------//
import FormButton from "../../auth/doctor/FormButton";
import alarmIcon from "../../../assets/icons/admin/alarm.svg";

const TriggerPayoutModal = ({ onCancel, onConfirm }) => {
    return (
        // Overlay: the popup shows instantly (Figma: Animate Instant, 0ms), so there is no transition or animation here
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            {/* Figma: 580px wide (30.2% of 1920), padding 64px 62px, radius 12px */}
            <div
                role="dialog"
                aria-modal="true"
                aria-label="Trigger Payout"
                className="flex w-full flex-col items-center justify-center rounded-xl bg-white px-6 py-10 768:w-[70%] 768:px-15.5 768:py-16 1024:w-[40%] 1920:w-[30.2%]"
            >
                <div className="flex w-full flex-col items-center gap-3">
                    {/* ----------------------------------------------- Icon and text ----------------------------------------------- */}

                    {/* Figma: 132px alarm icon (29% of the 456px content) */}
                    <img src={alarmIcon} alt="" aria-hidden="true" className="w-[29%]" />

                    {/* Figma: Lato 700 32px */}
                    <h2 className="w-full text-center font-lato text-2xl font-bold text-black 768:text-[32px]">Trigger Payout</h2>

                    {/* Figma: Lato italic 18px, #6B7280 */}
                    <p className="w-full text-center font-lato text-sm italic text-cool-gray 768:text-lg">Are you sure you want to process this payout?</p>

                    {/* ----------------------------------------------- Buttons ----------------------------------------------- */}

                    {/* Figma: gap 20px between the buttons */}
                    <div className="flex w-full flex-wrap items-center justify-center gap-3 768:gap-5">
                        <FormButton
                            type="button"
                            variant="solid"
                            fullWidth={false}
                            onClick={onCancel}
                            className="rounded-[15px] border border-orochimaru! bg-lilac-murmur! px-5 py-2.5 font-poppins text-base font-normal text-black! hover:bg-lilac-murmur! hover:opacity-80 768:text-xl"
                        >
                            Cancel
                        </FormButton>

                        {/* On hover the blue gets brighter, like a shine */}
                        <FormButton
                            type="button"
                            variant="solid"
                            fullWidth={false}
                            onClick={onConfirm}
                            className="rounded-[15px] bg-biloxi-blue! px-5 py-2.5 font-poppins text-base font-medium text-white transition duration-200 hover:bg-biloxi-blue! hover:opacity-100! hover:brightness-110 768:text-xl"
                        >
                            Confirm Payout
                        </FormButton>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TriggerPayoutModal;