import InfoRow, { InfoCard } from "../common/InfoRow";
import PanelCard, { PANEL_HEADING_PADDED } from "../common/PanelCard";
import calendarIcon from "../../../assets/icons/doctor/request_calendar.svg";
import clockIcon from "../../../assets/icons/doctor/request_clock.svg";

import videoCallIcon from "../../../assets/icons/doctor/lobby_type_video.svg";
import audioCallIcon from "../../../assets/icons/doctor/lobby_type_audio.svg";
import chatIcon from "../../../assets/icons/doctor/type_chat.svg";

export const APPOINTMENT_TYPE = {
    video: { label: "Video call", icon: videoCallIcon },
    audio: { label: "Audio", icon: audioCallIcon },
    chat: { label: "Chat", icon: chatIcon },
};

const RequestDetailsCard = ({ appointment }) => {
    const typeConfig = APPOINTMENT_TYPE[appointment.type];

    return (
        <PanelCard
            title="Appointment Details"
            headingId="appointment-details-heading"
            headingClassName={PANEL_HEADING_PADDED}
            variant="compact"
            className="flex-1"
        >
            <InfoCard>
                <InfoRow label="Requested Date & Time" text>
                    <div className="flex flex-wrap items-center gap-x-[18px] gap-y-2">
                        <span className="flex items-center gap-3">
                            <img src={calendarIcon} alt="" aria-hidden="true" className="h-6 w-6" />
                            {appointment.scheduledDate}
                        </span>
                        <span className="flex items-center gap-3">
                            <img src={clockIcon} alt="" aria-hidden="true" className="h-6 w-6" />
                            {appointment.time}
                        </span>
                    </div>
                </InfoRow>

                <InfoRow label="Consultation Type" text>
                    <span className="flex items-center gap-3">
                        {typeConfig && <img src={typeConfig.icon} alt="" aria-hidden="true" className="h-7 w-7" />}
                        {typeConfig?.label ?? appointment.type}
                    </span>
                </InfoRow>

                <InfoRow label="Duration" text>{appointment.duration} minutes</InfoRow>
                <InfoRow label="Reason for Visit" text>{appointment.reason}</InfoRow>
                <InfoRow label="Request ID" text>{appointment.requestId}</InfoRow>
            </InfoCard>
        </PanelCard>
    );
};

export default RequestDetailsCard;
