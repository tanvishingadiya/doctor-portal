import { useEffect, useRef, useState } from "react";
import ControlButton from "./ControlButton";
import EndConsultationModal from "./EndConsultationModal";
import personIcon from "../../../assets/icons/doctor/session_person.svg";
import flipCameraIcon from "../../../assets/icons/doctor/session_flip_camera.svg";
import cameraIcon from "../../../assets/icons/doctor/session_camera.svg";
import micIcon from "../../../assets/icons/doctor/session_mic.svg";
import hangupIcon from "../../../assets/icons/doctor/session_hangup.svg";
import { useWebRtcLobbyCall } from "../../../hooks/useWebRtcLobbyCall";

const VideoStage = ({ patient, onEnd }) => {
    const { localStream, remoteStream, status, error, isMuted, isCameraOff, facingMode, toggleMute, toggleCamera, flipCamera } = useWebRtcLobbyCall(patient.appointmentId, "video", true);
    const localVideo = useRef(null);
    const remoteVideo = useRef(null);
    const [confirmEnd, setConfirmEnd] = useState(false);
    useEffect(() => { if (localVideo.current) localVideo.current.srcObject = localStream; }, [localStream]);
    useEffect(() => { if (remoteVideo.current) remoteVideo.current.srcObject = remoteStream; }, [remoteStream]);

    return (
        <div className="flex min-h-0 flex-1 flex-col items-center justify-between gap-6 px-4 pb-8 pt-6 640:gap-[44px] 640:px-6 640:pb-[56px] 640:pt-[75px] 1536:px-[65px]">
            <div
                className="relative flex min-h-0 w-full max-w-full flex-1 1024:max-w-[600px] flex-col items-center justify-center gap-4 overflow-hidden rounded-[10px] bg-blue-whale 640:max-h-[440px]"
            >
                <video ref={remoteVideo} autoPlay playsInline className={`h-full w-full object-cover ${remoteStream ? "" : "hidden"}`} />
                {!remoteStream && <div className="flex flex-col items-center gap-4"><img src={personIcon} alt="" aria-hidden="true" className="h-[52px] w-[47px]" /><p className="m-0 font-poppins text-xl text-white 640:text-2xl">{status}</p></div>}
                {localStream ? (
                    <video ref={localVideo} autoPlay muted playsInline onLoadedMetadata={() => localVideo.current?.play().catch(() => {})} className="absolute bottom-4 right-4 h-28 w-40 rounded-lg bg-black object-cover 640:h-36 640:w-52" />
                ) : (
                    <div role="status" className="absolute bottom-4 right-4 flex h-28 w-40 items-center justify-center rounded-lg bg-black px-2 text-center font-lato text-xs text-white 640:h-36 640:w-52">
                        {error ? "Camera unavailable" : "Allow camera access to preview"}
                    </div>
                )}
                {error && <p role="alert" className="absolute left-3 right-3 top-3 m-0 rounded-md bg-red-900/90 p-2 text-center font-lato text-sm text-white">{error}</p>}
            </div>

            <div className="flex items-center gap-2 640:gap-6 1536:gap-20">
                <ControlButton
                    label={facingMode === "environment" ? "Switch to front camera" : "Switch to rear camera"}
                    pressed={facingMode === "environment"}
                    onClick={flipCamera}
                >
                    <img src={flipCameraIcon} alt="" aria-hidden="true" className="h-5 w-auto 640:h-[26px]" />
                </ControlButton>
                <ControlButton
                    label={isCameraOff ? "Turn camera on" : "Turn camera off"}
                    pressed={isCameraOff}
                    isOff={isCameraOff}
                    onClick={toggleCamera}
                >
                    <img src={cameraIcon} alt="" aria-hidden="true" className="h-4 w-auto 640:h-[21px]" />
                </ControlButton>
                <ControlButton
                    label={isMuted ? "Unmute microphone" : "Mute microphone"}
                    pressed={isMuted}
                    isOff={isMuted}
                    onClick={toggleMute}
                >
                    <img src={micIcon} alt="" aria-hidden="true" className="h-5 w-auto 640:h-[27px]" />
                </ControlButton>
                <ControlButton label="End call" variant="danger" onClick={() => setConfirmEnd(true)}>
                    <img src={hangupIcon} alt="" aria-hidden="true" className="h-2.5 w-auto 640:h-3" />
                </ControlButton>
            </div>
            {confirmEnd && <EndConsultationModal onClose={() => setConfirmEnd(false)} onConfirm={onEnd} />}
        </div>
    );
};

export default VideoStage;

