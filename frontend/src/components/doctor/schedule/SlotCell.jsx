//imports
import callIcon from "../../../assets/icons/doctor/call.svg";
import videoCallIcon from "../../../assets/icons/doctor/video_call.svg";

// Display configurations for weekly schedule slots.
const slotTypes = {
    available: {
        kind: "dot",
        label: "Available",
        dotClass: "bg-liberty-green",
    },

    pending: {
        kind: "dot",
        label: "Pending",
        dotClass: "bg-marigold-orange",
    },

    audio: {
        kind: "icon",
        label: "Audio",
        icon: callIcon,
    },

    video: {
        kind: "icon",
        label: "Video",
        icon: videoCallIcon,
    },

    conference: {
        kind: "plain",
        label: "Conference",
        textClass: "text-liberty-blue",
    },

    meeting: {
        kind: "plain",
        label: "Meeting",
        textClass: "text-vivid-purple",
    },

    weekend: {
        kind: "plain",
        label: "Weekend",
        textClass: "text-biloxi-blue",
    },
};

const SlotCell = ({ type }) => {
    // display the type of data i.e., avialable, pending, etc
    //direct access to property
    const slot = slotTypes[type];

    // Return nothing if the provided slot type is not defined.
    if (!slot) return null;

    // Display coloured text for conference, meeting and weekend slots.
    if (slot.kind === "plain") {
        return (
            <span
                className={`whitespace-nowrap font-poppins text-xs xl:text-[13px] 2xl:text-[15px] ${slot.textClass}`}
            >
                {slot.label}
            </span>
        );
    }

    // Display the call or video icon with its label.
    if (slot.kind === "icon") {
        return (
            <span className="inline-flex items-center justify-center gap-1.5 xl:gap-2 2xl:gap-3">
                <img
                    src={slot.icon}
                    alt=""
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 object-contain xl:h-5 xl:w-5 2xl:h-6 2xl:w-6"
                />

                <span className="whitespace-nowrap font-lato text-xs text-dim-grey xl:text-[13px] 2xl:text-[15px]">
                    {slot.label}
                </span>
            </span>
        );
    }

    // Display a coloured status dot with its label.
    // This is used for available and pending slots.
    return (
        <span className="inline-flex items-center justify-center gap-1.5 xl:gap-2 2xl:gap-3">
            <span
                aria-hidden="true"
                className={`h-3 w-3 shrink-0 rounded-full xl:h-3.5 xl:w-3.5 2xl:h-4 2xl:w-4 ${slot.dotClass}`}
            />

            <span className="whitespace-nowrap font-poppins text-xs text-dim-grey xl:text-[13px] 2xl:text-[15px]">
                {slot.label}
            </span>
        </span>
    );
};

export default SlotCell;