import { Link } from "react-router-dom";
import StatusBadge from "./StatusBadge";
import patientAvatar from "../../../assets/images/doctor/patient_avatar.png";

import { APPOINTMENT_TYPE } from "./RequestDetailsCard";
import { getProfileLink } from "../../../utils/doctor/usePatientNavigation";

import joinVideoIcon from "../../../assets/icons/doctor/action_video.svg";
import viewIcon from "../../../assets/icons/doctor/iconoir_eye.svg";
import rescheduleIcon from "../../../assets/icons/doctor/action_reschedule.svg";
import cancelIcon from "../../../assets/icons/doctor/action_cancel.svg";

const LOBBY_PATH = "/doctor/virtuallobby";

// Shared by the table header and appointment rows.
export const ROW_GRID_COLUMNS =
    "1280:grid-cols-[minmax(84px,0.86fr)_minmax(180px,1.64fr)_minmax(110px,1.14fr)_minmax(120px,1.14fr)_minmax(210px,1fr)]";


const MobileLabel = ({ children }) => (
    <span className="font-poppins text-sm font-medium text-liberty-blue 1280:hidden">
        {children}
    </span>
);


const AppointmentRow = ({
    appointment,
    onReschedule,
    onCancel,
}) => {
    const { time, patient, type, status } = appointment;
    const typeConfig = APPOINTMENT_TYPE[type];
    const normalizedStatus = String(status).toLowerCase().replaceAll("_", "-");
    const canJoin = ["confirmed", "upcoming", "waiting", "in-progress"].includes(normalizedStatus);
    const canReschedule = ["pending", "pending-review", "needs-info", "confirmed", "upcoming"].includes(normalizedStatus);
    const canCancel = ["pending", "pending-review", "needs-info", "confirmed", "upcoming", "waiting"].includes(normalizedStatus);

    const actions = [
        {
            key: "join",
            label: "Join video call",
            icon: joinVideoIcon,
            disabled: !canJoin,
            // Join -> the Virtual Lobby, with this patient selected in the queue
            link: { to: LOBBY_PATH, state: { lobbyId: appointment.id || appointment.appointmentId, patientName: patient.name } },
        },
        {
            key: "view",
            label: "View details",
            icon: viewIcon,
            link: getProfileLink(patient),
        },
        {
            key: "reschedule",
            label: "Reschedule appointment",
            icon: rescheduleIcon,
            disabled: !canReschedule,
            onClick: onReschedule,
        },
        {
            key: "cancel",
            label: "Cancel appointment",
            icon: cancelIcon,
            disabled: !canCancel,
            onClick: onCancel,
        },
    ];

    return (
        <li
            className={`flex w-full flex-col gap-3 border-b border-child-of-light px-3 py-4 last:border-b-0 640:px-4 1280:grid 1280:items-center 1280:gap-0 1280:px-3.5 1280:py-2 ${ROW_GRID_COLUMNS}`}
        >
            <div className="flex w-full items-center justify-between gap-4 1280:block 1280:p-3 1536:p-4">
                <MobileLabel>Time</MobileLabel>

                <span className="w-full text-right font-lato text-sm text-dim-grey 640:text-base 1280:text-left">
                    {time}
                </span>
            </div>

            <div className="flex w-full items-center gap-3 640:gap-4 1280:gap-3 1280:p-3 1536:gap-4 1536:p-4">
                <img
                    src={patientAvatar}
                    alt={patient.name}
                    className="h-[50px] w-[50px] shrink-0 rounded-full object-cover"
                />

                <div className="flex w-full flex-col gap-1 font-lato text-sm text-dim-grey 640:text-base">
                    <span className="truncate px-1.5 leading-6">
                        {patient.name}
                    </span>

                    <span className="truncate px-1.5 leading-6">
                        Age: {patient.age}
                    </span>
                </div>
            </div>

            <div className="flex w-full items-center justify-between gap-4 1280:justify-start 1280:p-3 1536:p-4">
                <MobileLabel>Type</MobileLabel>

                <span className="flex w-full items-center gap-2 640:gap-3">
                    {typeConfig && (
                        <img
                            src={typeConfig.icon}
                            alt=""
                            aria-hidden="true"
                            className="h-6 w-6 shrink-0 object-contain 640:h-7 640:w-7"
                        />
                    )}

                    <span className="truncate font-lato text-sm text-dim-grey 640:text-base">
                        {typeConfig?.label ?? type}
                    </span>
                </span>
            </div>

            <div className="flex w-full items-center justify-between gap-4 1280:justify-start 1280:p-3 1536:p-4">
                <MobileLabel>Status</MobileLabel>
                <StatusBadge status={status} />
            </div>

            <div className="flex w-full items-center justify-end gap-3 border-t border-child-of-light pt-3 640:gap-4 1280:w-auto 1280:justify-start 1280:gap-3.5 1280:border-t-0 1280:p-2 1280:pt-2 1536:p-3">
                {actions.map(({ key, label, icon, link, onClick, disabled }) => {
                    const iconImage = (
                        <img
                            src={icon}
                            alt=""
                            aria-hidden="true"
                            className="h-6 w-6 object-contain 1280:h-7 1280:w-7"
                        />
                    );
                    const common = {
                        "aria-label": `${label} - ${patient.name}`,
                        title: label,
                    };
                    const base = "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-biloxi-blue 1280:h-10 1280:w-10";

                    // Moving to another page -> a link
                    if (link && disabled) {
                        return (
                            <span
                                key={key}
                                aria-label={`${label} - ${patient.name}; accept the appointment first`}
                                title="Accept the appointment before joining"
                                aria-disabled="true"
                                className={`${base} cursor-not-allowed opacity-40`}
                            >
                                {iconImage}
                            </span>
                        );
                    }

                    if (link) {
                        return (
                            <Link key={key} {...link} {...common} className={`${base} cursor-pointer hover:opacity-70`}>
                                {iconImage}
                            </Link>
                        );
                    }

                    if (disabled) {
                        return (
                            <button
                                key={key}
                                type="button"
                                disabled
                                aria-label={`${label} - ${patient.name}; unavailable for ${status} appointments`}
                                title={`Cannot ${label.toLowerCase()} while the appointment is ${status}`}
                                className={`${base} cursor-not-allowed opacity-40`}
                            >
                                {iconImage}
                            </button>
                        );
                    }

                    // Opening a popup -> a button
                    return (
                        <button
                            key={key}
                            type="button"
                            {...common}
                            onClick={() => onClick?.(appointment)}
                            className={`${base} cursor-pointer hover:opacity-70`}
                        >
                            {iconImage}
                        </button>
                    );
                })}
            </div>
        </li>
    );
};

export default AppointmentRow;
