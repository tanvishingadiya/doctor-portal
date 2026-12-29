//imports
import sendMessageIcon from "../../../assets/icons/doctor/sendmessage.svg";
import addNoteIcon from "../../../assets/icons/doctor/addnote.svg";
import startConsultIcon from "../../../assets/icons/doctor/startcon.svg";
import addPrescriptionIcon from "../../../assets/icons/doctor/addpres.svg";

// Stores the label, border colour, and icon for each quick action.
const ACTIONS = [
    { label: "Send Message", border: "border-bluish-purple", icon: sendMessageIcon },
    { label: "Add Note", border: "border-copper-orange", icon: addNoteIcon },
    { label: "Start Consultation", border: "border-royal-blue", icon: startConsultIcon },
    { label: "Add Prescription", border: "border-welsh-green", icon: addPrescriptionIcon },
];

//displays all 4 quick actions that present in grid
//clickable and redirect to the mentioned page
const PatientQuickActions = ({ onAction }) => (
    // Container query allows the grid to respond to the available card width.
    <div className="@container min-w-0">
        <div className="grid min-w-0 grid-cols-1 content-start gap-3 @[18rem]:grid-cols-2">
            {/* Create one button for each quick action. */}
            {ACTIONS.map(({ label, border, icon }) => (
                <button
                    key={label}
                    type="button"
                    onClick={() => onAction(label)}
                    className={`flex h-[64px] w-full min-w-0 cursor-pointer items-center gap-3 rounded-[14px] border bg-white px-[14px] text-left font-poppins text-[16px] font-medium leading-[27px] text-dim-grey transition-colors hover:bg-slate-50 2xl:text-[18px] ${border}`}
                >
                    {/* Icon representing the action. */}
                    <img
                        src={icon}
                        alt=""
                        aria-hidden="true"
                        className="h-9 w-9 shrink-0 object-contain"
                    />

                    {/* Action name. */}
                    <span className="min-w-0 truncate">{label}</span>
                </button>
            ))}
        </div>
    </div>
);

export default PatientQuickActions;
