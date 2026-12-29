// -------------------------------------------------------- All Imports ---------------------------------------------------- //
import IconButton from "../common/IconButton";
import eyeIcon from "../../../assets/icons/doctor/iconoir_eye.svg";
import flagIcon from "../../../assets/icons/admin/admin_flag.svg";

// -------------------------------------------------------- Component ---------------------------------------------------- //

// Renders the row action buttons: the view (eye) icon always shows, while the flag icon appears only if the prescription has flags
const PrescriptionActions = ({ prescription, onView, onFlag }) => {
    return (
        <div className="flex items-center gap-[13px]">
            {/* Opens the prescription details view */}
            <IconButton icon={eyeIcon} label={`View ${prescription.rx}`} onClick={() => onView(prescription)} />

            {/* Shows the flag action button only when this prescription has one or more flags */}
            {prescription.flags.length > 0 && (
                <IconButton icon={flagIcon} label={`Flag ${prescription.rx}`} onClick={() => onFlag(prescription)} />
            )}
        </div>
    );
};

export default PrescriptionActions;