// -------------------------------------------------------- All imports ----------------------------------------------------//
import { Link } from "react-router-dom";
import IconButton from "../common/IconButton";
import viewIcon from "../../../assets/icons/admin/provider_view.svg";
import editIcon from "../../../assets/icons/admin/provider_edit.svg";
import rejectIcon from "../../../assets/icons/admin/provider_reject.svg";

const PatientActions = ({ patient, onEdit, onSuspend }) => {
    return (
        // Each icon is 21px and the gap between them is 13px
        <div className="flex items-center gap-3.25">
            <Link
                to={`/admin/patients/${patient?.id}`}
                aria-label="View patient"
                className="inline-flex size-[21px] cursor-pointer items-center justify-center transition-opacity hover:opacity-70"
            >
                <img src={viewIcon} alt="View patient" className="size-full object-contain" />
            </Link>
            <IconButton icon={editIcon} label="Edit" size={21} showTitle={false} hoverClassName="" onClick={() => onEdit?.(patient)} />
            <IconButton icon={rejectIcon} label="Suspend" size={21} showTitle={false} hoverClassName="" onClick={() => onSuspend?.(patient)} />
        </div>
    );
};

export default PatientActions;