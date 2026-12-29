import { Link } from "react-router-dom";
import startIcon from "../../../assets/icons/doctor/lobby_action_start.svg";
import messageIcon from "../../../assets/icons/doctor/lobby_action_message.svg";
import profileIcon from "../../../assets/icons/doctor/lobby_action_profile.svg";
import noShowIcon from "../../../assets/icons/doctor/lobby_action_noshow.svg";

// Look of the four buttons: icon background + label colour (from the Figma)
const ACTION_STYLES = {
    start: { iconBg: "bg-ice-blue", text: "text-hermes", icon: startIcon, iconClass: "h-5 w-auto" },
    message: { iconBg: "bg-placebo-turquoise", text: "text-forest-shadows", icon: messageIcon, iconClass: "h-[29px] w-[29px]" },
    profile: { iconBg: "bg-cloud-gray", text: "text-charcoal-gray", icon: profileIcon, iconClass: "h-[29px] w-[29px]" },
    noShow: { iconBg: "bg-blush-pink", text: "text-dark-rose", icon: noShowIcon, iconClass: "h-[29px] w-[29px]" },
};

const TILE_CLASSES =
    "flex min-h-[130px] flex-col items-center justify-center gap-3 rounded-[10px] border border-american-glory bg-white px-2 py-5 transition-colors";
const ENABLED_CLASSES =
    "cursor-pointer hover:border-biloxi-blue/50 hover:bg-frost-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-biloxi-blue";
const DISABLED_CLASSES = "cursor-not-allowed opacity-50";

// One square action: a <Link> when it opens another page (link = { to, state }), a <button> when it acts here
const ActionButton = ({ styleKey, label, disabled, link, onClick }) => {
    const style = ACTION_STYLES[styleKey];

    const content = (
        <>
            <span className={`flex h-[50px] w-[50px] items-center justify-center rounded-md ${style.iconBg}`}>
                <img src={style.icon} alt="" aria-hidden="true" className={style.iconClass} />
            </span>
            <span className={`text-center font-lato text-base font-medium 640:text-lg ${style.text}`}>
                {label}
            </span>
        </>
    );

    if (link) {
        // A link cannot be disabled, so a greyed tile is shown when no patient is selected
        return disabled ? (
            <span role="link" aria-disabled="true" className={`${TILE_CLASSES} ${DISABLED_CLASSES}`}>
                {content}
            </span>
        ) : (
            <Link {...link} className={`${TILE_CLASSES} ${ENABLED_CLASSES}`}>
                {content}
            </Link>
        );
    }

    return (
        <button
            type="button"
            onClick={onClick}
            disabled={disabled}
            className={`${TILE_CLASSES} ${disabled ? DISABLED_CLASSES : ENABLED_CLASSES}`}
        >
            {content}
        </button>
    );
};

const LobbyActions = ({ disabled, noShowDisabled = false, startLink, messageLink, profileLink, onMarkNoShow }) => (
    <section
        aria-label="Patient actions"
        className="grid grid-cols-2 gap-2.5 rounded-2xl bg-himalayan-white p-2.5 640:grid-cols-4 640:p-5"
    >
        <ActionButton styleKey="start" label="Start Consultation" disabled={disabled} link={startLink} />
        <ActionButton styleKey="message" label="Message Patient" disabled={disabled} link={messageLink} />
        <ActionButton styleKey="profile" label="View Profile" disabled={disabled} link={profileLink} />
        <ActionButton styleKey="noShow" label="Mark No-Show" disabled={disabled || noShowDisabled} onClick={onMarkNoShow} />
    </section>
);

export default LobbyActions;
