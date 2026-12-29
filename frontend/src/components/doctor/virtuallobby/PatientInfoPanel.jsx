import EmptyMessage from "../common/EmptyMessage";
import InfoRow from "../common/InfoRow";
import PanelCard from "../common/PanelCard";
import PatientSummary from "../common/PatientSummary";
import TagList from "../common/TagList";
import clockIcon from "../../../assets/icons/doctor/lobby_clock_blue.svg";
import queueVideoIcon from "../../../assets/icons/doctor/lobby_video.svg";
import queueAudioIcon from "../../../assets/icons/doctor/lobby_audio.svg";
import queueChatIcon from "../../../assets/icons/doctor/lobby_chat.svg";
import typeVideoIcon from "../../../assets/icons/doctor/lobby_type_video.svg";
import typeAudioIcon from "../../../assets/icons/doctor/lobby_type_audio.svg";
import typeChatIcon from "../../../assets/icons/doctor/lobby_type_chat.svg";

export const CALL_TYPES = {
    video: { label: "Video call", queueIcon: queueVideoIcon, panelIcon: typeVideoIcon },
    audio: { label: "Audio call", queueIcon: queueAudioIcon, panelIcon: typeAudioIcon },
    chat: { label: "Chat", queueIcon: queueChatIcon, panelIcon: typeChatIcon },
};

// One cell of the Time | Consultation Type | Duration row.
// The vertical divider is shorter than the cell (11px inset), as in the design.
const InfoCell = ({ label, children, hasDivider = false }) => (
    <div
        className={`relative flex flex-col gap-3 border-b-2 border-bellflower-blue px-3 py-4 640:gap-8 640:border-b-0 640:px-5 640:py-5 ${hasDivider ? "640:after:absolute 640:after:right-0 640:after:top-[11px] 640:after:h-24 640:after:w-0.5 640:after:bg-bellflower-blue" : ""
            }`}
    >
        <span className="font-lato text-base font-medium leading-[22px] text-dim-grey 640:text-lg">
            {label}
        </span>
        <span className="flex items-center gap-2 font-lato text-base text-black">
            {children}
        </span>
    </div>
);

const HEADING = "m-0 flex h-[49px] items-center font-poppins text-xl font-medium text-black";


const PatientInfoPanel = ({ patient }) => {
    const typeConfig = patient ? CALL_TYPES[patient.type] : null;

    return (
        <PanelCard
            title="Patient Information"
            headingId="patient-information-heading"
            headingClassName={HEADING}
            variant="compact"
        >
            {patient ? (
                <div className="rounded-[14px] bg-white pb-6 640:pb-[33px]">
                    <div className="mx-2.5 flex items-center gap-4 border-b-2 border-bellflower-blue px-3 pb-[21px] pt-[22px] 640:gap-6 640:px-5">
                        <PatientSummary patient={patient} />
                    </div>

                    <div className="mx-2.5 grid grid-cols-1 border-b-2 border-bellflower-blue 640:grid-cols-3">
                        <InfoCell label="Time" hasDivider>
                            <img src={clockIcon} alt="" aria-hidden="true" className="h-5 w-5 shrink-0" />
                            {patient.time}
                        </InfoCell>
                        <InfoCell label="Consultation Type" hasDivider>
                            <img src={typeConfig.panelIcon} alt="" aria-hidden="true" className="h-5 w-auto shrink-0" />
                            {typeConfig.label}
                        </InfoCell>
                        <InfoCell label="Duration">{patient.duration}</InfoCell>
                    </div>

                    <InfoRow label="Reason for Visit" spacious>
                        <p className="m-0 break-words font-lato text-base leading-5 text-black">
                            {patient.reasonForVisit}
                        </p>
                    </InfoRow>
                    <InfoRow label="Medical Conditions" spacious>
                        <TagList items={patient.conditions} size="wide" />
                    </InfoRow>
                    <InfoRow label="Allergies" spacious>
                        <TagList items={patient.allergies} variant="danger" size="wide" />
                    </InfoRow>
                    <InfoRow label="Current Medications" spacious>
                        <TagList items={patient.medications} size="wide" />
                    </InfoRow>
                </div>
            ) : (
                <EmptyMessage className="rounded-[14px] bg-white">
                    Select a patient from the waiting queue to see the details.
                </EmptyMessage>
            )}
        </PanelCard>
    );
};

export default PatientInfoPanel;
