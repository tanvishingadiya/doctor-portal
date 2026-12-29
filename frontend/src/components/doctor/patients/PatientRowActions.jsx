
import eyeIcon from "../../../assets/icons/doctor/iconoir_eye.svg";
import pencilIcon from "../../../assets/icons/doctor/greenpen.svg";
import deleteIcon from "../../../assets/icons/doctor/redbin.svg";

// Shared styling for the View and Edit action buttons.
const buttonClass =
    "flex h-7 w-7 cursor-pointer items-center justify-center rounded-[4px] transition-colors hover:bg-child-of-light";

//displays view,edit and delete actions.
const PatientRowActions = ({ patient, onView, onEdit }) => (
    <div className="flex items-center gap-2 2xl:gap-[14px]">
        {/* View patient details. */}
        <button
            type="button"
            onClick={() => onView(patient)}
            aria-label={`View patient ${patient.id}`}
            title={`View ${patient.name}`}
            className={`${buttonClass} text-rainmaker`}
        >
            <img
                src={eyeIcon}
                alt=""
                aria-hidden="true"
                className="h-6 w-6"
            />
        </button>

        {/* Edit allergies only. */}
        <button
            type="button"
            onClick={() => onEdit(patient)}
            aria-label={`Edit allergies for patient ${patient.id}`}
            title={`Edit allergies for ${patient.name}`}
            className={`${buttonClass} text-welsh-green`}
        >
            <img
                src={pencilIcon}
                alt=""
                aria-hidden="true"
                className="h-6 w-6"
            />
        </button>

        {/* Delete action is currently disabled. */}
        <button
            type="button"
            disabled
            aria-disabled="true"
            aria-label={`Delete patient ${patient.id}`}
            title={`Delete ${patient.name}`}
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-[4px] text-glowing-brake-disc"
        >
            <img
                src={deleteIcon}
                alt=""
                aria-hidden="true"
                className="h-6 w-6"
            />
        </button>
    </div>
);

export default PatientRowActions;
