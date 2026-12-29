import StatusPill from "./StatusPill";
import patientAvatar from "../../../assets/images/doctor/patient_avatar.png";
import { CALL_TYPES } from "./PatientInfoPanel";
import fileIcon from "../../../assets/icons/doctor/lobby_file.svg";
import clockAmberIcon from "../../../assets/icons/doctor/lobby_clock_amber.svg";
import clockGreenIcon from "../../../assets/icons/doctor/lobby_clock_green.svg";
import clockRedIcon from "../../../assets/icons/doctor/lobby_clock_red.svg";

const WAIT_TONES = {
    green: { textClass: "text-[#22A06B]", icon: clockGreenIcon },
    amber: { textClass: "text-[#F59E0B]", icon: clockAmberIcon },
    red: { textClass: "text-glowing-brake-disc", icon: clockRedIcon },
};
const getWaitTone = (minutes) => minutes >= 12 ? WAIT_TONES.red : minutes >= 5 ? WAIT_TONES.amber : WAIT_TONES.green;

const QueueCard = ({ patient, isSelected, onSelect }) => {
    const typeConfig = CALL_TYPES[patient.type];
    const waitTone = getWaitTone(patient.waitingMinutes);

    return (
        <li>
            <button
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelect(patient.id)}
                className={`block w-full cursor-pointer rounded-[10px] border bg-white px-3.5 pb-[9px] pt-3.5 text-left transition-colors hover:border-biloxi-blue/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-biloxi-blue ${
                    isSelected ? "border-biloxi-blue ring-1 ring-biloxi-blue" : "border-lilac-murmur"
                }`}
            >
                <span className="flex items-start gap-3 640:gap-4">
                    <img
                        src={patientAvatar}
                        alt=""
                        aria-hidden="true"
                        className="h-[50px] w-[50px] shrink-0 rounded-full object-cover"
                    />

                    <span className="flex w-full flex-1 flex-col gap-1.5">
                        <span className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                            <span className="truncate font-poppins text-lg font-medium text-black">{patient.name}</span>
                            <span className="640:mr-10">
                                <StatusPill status={patient.status} />
                            </span>
                        </span>

                        <span className="flex flex-wrap items-center gap-x-6 gap-y-1 font-lato text-xs text-black">
                            <span className="font-medium">{patient.time}</span>
                            <span className="flex items-center gap-2">
                                <img src={typeConfig.queueIcon} alt="" aria-hidden="true" className="h-3.5 w-auto" />
                                {typeConfig.label}
                            </span>
                        </span>
                    </span>
                </span>

                <span className="mb-[7px] mt-2.5 block h-px bg-lilac-murmur" aria-hidden="true" />

                <span className="flex items-center gap-2 font-lato text-sm leading-5 text-dim-grey">
                    <img src={fileIcon} alt="" aria-hidden="true" className="h-[13px] w-auto shrink-0" />
                    {patient.shortReason}
                </span>
                <span
                    className={`mt-[5px] flex items-center gap-2 font-lato text-sm leading-5 ${waitTone.textClass}`}
                >
                    <img src={waitTone.icon} alt="" aria-hidden="true" className="h-[13px] w-[13px] shrink-0" />
                    Waiting: {patient.waitingMinutes} min
                </span>
            </button>
        </li>
    );
};

export default QueueCard;
