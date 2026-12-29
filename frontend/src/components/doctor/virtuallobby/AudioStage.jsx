import { useEffect, useRef, useState } from "react";
import { EndCallButton, MuteButton } from "./ControlButton";
import EndConsultationModal from "./EndConsultationModal";
import phoneIcon from "../../../assets/icons/doctor/session_phone_big.svg";
import { useWebRtcLobbyCall } from "../../../hooks/useWebRtcLobbyCall";

const AudioStage = ({ patient, onEnd }) => {
    const { remoteStream, status, error, isMuted, toggleMute } = useWebRtcLobbyCall(patient.appointmentId, "audio", true);
    const remoteAudio = useRef(null);
    const [confirmEnd, setConfirmEnd] = useState(false);
    useEffect(() => { if (remoteAudio.current) remoteAudio.current.srcObject = remoteStream; }, [remoteStream]);
    return <div className="flex min-h-0 flex-1 flex-col items-center justify-between px-4 pb-8 640:pb-[100px]">
        <audio ref={remoteAudio} autoPlay />
        <div className="flex flex-col items-center gap-4 pt-12 text-center 640:gap-6 640:pt-[149px]">
            <img src={phoneIcon} alt="" aria-hidden="true" className="h-[52px] w-[52px]" />
            <div className="flex flex-col gap-3 640:gap-4">
                <p className="m-0 font-poppins text-xl text-white 640:text-2xl">{status}</p>
                <p className="m-0 font-poppins text-base text-slate-mist 640:text-xl">
                    Start Consultation In Progress
                </p>
            </div>
        </div>

        {error && <p role="alert" className="rounded-md bg-red-900/90 p-2 text-center font-lato text-sm text-white">{error}</p>}

        <div className="flex items-center gap-10 640:gap-12 1536:gap-20">
            <MuteButton isMuted={isMuted} onToggle={toggleMute} />
            <EndCallButton onClick={() => setConfirmEnd(true)} />
        </div>
        {confirmEnd && <EndConsultationModal onClose={() => setConfirmEnd(false)} onConfirm={onEnd} />}
    </div>;
};

export default AudioStage;

