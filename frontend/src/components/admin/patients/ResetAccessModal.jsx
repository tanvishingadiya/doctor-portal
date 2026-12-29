import Modal from "../common/Modal";
import AdminButton from "../common/AdminButton";
import alarmIcon from "../../../assets/icons/admin/alarm.svg";

const ResetAccessModal = ({ open, onClose, onConfirm }) => {
    return (
        <Modal open={open} onClose={onClose} label="Reset access" className="w-full max-w-[90%] 768:max-w-[580px]">
            <div className="flex flex-col items-center gap-3 px-6 py-10 text-center 768:px-[62px] 768:py-16">
                <img src={alarmIcon} alt="" className="h-[96px] w-[96px] 768:h-[132px] 768:w-[132px]" />
                <h2 className="font-lato text-[24px] font-bold text-black 768:text-[32px]">
                    Reset access for this patient account?
                </h2>
                <p className="font-lato text-[16px] italic text-cool-gray 768:text-[18px]">
                    This will allow the patient to regain account access
                </p>
                <div className="mt-1 flex flex-wrap items-center justify-center gap-5">
                    <AdminButton type="button" variant="outline" onClick={onClose}>Cancel</AdminButton>
                    <AdminButton
                        type="button"
                        variant="primary"
                        className="font-medium"
                        onClick={() => {
                            onConfirm?.();
                            onClose?.();
                        }}
                    >
                        Reset Access
                    </AdminButton>
                </div>
            </div>
        </Modal>
    );
}

export default ResetAccessModal
