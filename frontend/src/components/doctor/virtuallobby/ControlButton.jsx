import { useState } from "react";
import micIcon from "../../../assets/icons/doctor/session_mic.svg";
import hangupIcon from "../../../assets/icons/doctor/session_hangup.svg";

const VARIANT_CLASSES = {
    light: "bg-lilac-murmur hover:bg-white",
    danger: "bg-whero-red hover:bg-firebrick-red",
};


const ControlButton = ({ label, variant = "light", isOff = false, pressed, onClick, children }) => (
    <button
        type="button"
        aria-label={label}
        title={label}
        aria-pressed={pressed}
        onClick={onClick}
        className={`relative flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white 640:h-[70px] 640:w-[70px] ${VARIANT_CLASSES[variant]}`}
    >
        {children}
        {isOff && (
            <span
                aria-hidden="true"
                className="absolute h-0.5 w-8 rotate-45 rounded bg-whero-red 640:w-11"
            />
        )}
    </button>
);

/** Mute / unmute button (keeps its own muted state). Used by the video and audio calls. */
export const MuteButton = ({ isMuted: controlledMuted, onToggle }) => {
    const [isMuted, setIsMuted] = useState(false);
    const muted = controlledMuted ?? isMuted;

    return (
        <ControlButton
            label={muted ? "Unmute microphone" : "Mute microphone"}
            pressed={muted}
            isOff={muted}
            onClick={onToggle || (() => setIsMuted((previous) => !previous))}
        >
            <img src={micIcon} alt="" aria-hidden="true" className="h-5 w-auto 640:h-[27px]" />
        </ControlButton>
    );
};

/** Red "End call" button. */
export const EndCallButton = ({ onClick }) => (
    <ControlButton label="End call" variant="danger" onClick={onClick}>
        <img src={hangupIcon} alt="" aria-hidden="true" className="h-2.5 w-auto 640:h-3" />
    </ControlButton>
);

export default ControlButton;
