import { useEffect, useRef, useState } from "react";
import profileIcon from "../../../../assets/images/doctor/standard_doctor_avatar.png";
import flipCameraIcon from "../../../../assets/icons/doctor/session_flip_camera.svg";
import videoIcon from "../../../../assets/icons/doctor/session_camera.svg";
import micIcon from "../../../../assets/icons/doctor/session_mic.svg";
import hangupIcon from "../../../../assets/icons/doctor/session_hangup.svg";
import personIcon from "../../../../assets/icons/doctor/session_person.svg";
import patientAvatar from "../../../../assets/images/doctor/patient_avatar.png";
import { bookingData } from "../../../../data/patient/appointmentData";
import { getAppointmentById, getMessages, sendMessage, updateConsultation } from "../../../../services/patient/appointmentservice";
import { authStore } from "../../../../services/store/authStore";
import { useWebRtcLobbyCall } from "../../../../hooks/useWebRtcLobbyCall";
import { useConsultationEndSync } from "../../../../hooks/useConsultationEndSync";
import ChatStage from "../../../doctor/virtuallobby/ChatStage";

const formatElapsed = (seconds) => String(Math.floor(seconds / 60)).padStart(2, "0") + ":" + String(seconds % 60).padStart(2, "0");
const mapChatMessages = (rows) => {
  const currentUserId = authStore.getSession()?.user?.id;
  return (rows || []).map((row) => {
    const senderRole = String(row.sender_role || "").toLowerCase();
    const isPatient = senderRole ? senderRole === "patient" : Number(row.sender_user_id) === Number(currentUserId);
    return {
      id: row.id,
      sender: isPatient ? "patient" : "doctor",
      text: row.message_text || row.message || "",
      time: new Date(row.created_at || row.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false }),
    };
  });
};

const PatientChatConsultation = ({ appointmentId, appointment, onEnd }) => {
  useConsultationEndSync(appointmentId, getAppointmentById, onEnd);
  const [messages, setMessages] = useState([]);
  const [error, setError] = useState("");
  const [ending, setEnding] = useState(false);
  const [endError, setEndError] = useState("");

  useEffect(() => {
    if (!appointmentId) return undefined;
    let active = true;
    const refresh = () => getMessages(appointmentId)
      .then((rows) => {
        if (!active) return;
        setMessages(mapChatMessages(rows));
        setError("");
      })
      .catch((loadError) => { if (active) setError(loadError.message || "Could not load consultation messages."); });
    refresh();
    const timer = window.setInterval(refresh, 2500);
    return () => { active = false; window.clearInterval(timer); };
  }, [appointmentId]);

  const handleSend = async (text) => {
    try {
      await sendMessage(appointmentId, text);
      const rows = await getMessages(appointmentId);
      setMessages(mapChatMessages(rows));
      setError("");
    } catch (sendError) {
      setError(sendError.message || "Could not send message.");
    }
  };

  const handleEnd = async () => {
    try {
      setEnding(true);
      setEndError("");
      await updateConsultation(appointmentId, "end");
      onEnd();
    } catch (endCallError) {
      setEndError(endCallError.message || "Could not end consultation. Please try again.");
    } finally {
      setEnding(false);
    }
  };

  return <section className="min-w-0 rounded-2xl bg-himalayan-white p-[10px]">
    <div className="overflow-hidden rounded-2xl bg-thamar-black">
      <div className="flex items-center justify-between gap-4 bg-white px-5 py-[15px]">
        <div className="flex items-center gap-3"><img src={profileIcon} alt="Doctor" className="h-10 w-10 rounded-full object-cover" /><div><p className="font-poppins text-sm font-medium text-black">{appointment?.doctorName || bookingData.consultation.patientName}</p><p className="font-lato text-xs text-dim-grey">Chat consultation</p></div></div>
        <span className="font-lato text-sm text-black">Live chat</span>
      </div>
      {error && <p role="alert" className="m-2 rounded-md bg-red-900/90 p-2 text-center font-lato text-sm text-white">{error}</p>}
      {endError && <p role="alert" className="m-2 rounded-md bg-red-900/90 p-2 text-center font-lato text-sm text-white">{endError}</p>}
      <div className="flex h-[560px] flex-col bg-blue-whale sm:h-[640px]">
        <ChatStage messages={messages} patientAvatar={patientAvatar} onSend={handleSend} onEnd={handleEnd} />
      </div>
      {ending && <p role="status" className="m-0 bg-white px-4 py-2 text-center font-lato text-sm text-dim-grey">Ending consultation…</p>}
    </div>
  </section>;
};

const CallConsultationStep = ({ appointmentId, appointment, onEnd }) => {
  useConsultationEndSync(appointmentId, getAppointmentById, onEnd);
  const { consultation } = bookingData;
  const typeLabel = String(appointment?.consultationType || "video").toLowerCase();
  const callType = typeLabel.includes("audio") ? "audio" : "video";
  const { localStream, remoteStream, status, error, isMuted, isCameraOff, facingMode, toggleMute, toggleCamera, flipCamera } = useWebRtcLobbyCall(appointmentId, callType, false);
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const remoteAudioRef = useRef(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [ending, setEnding] = useState(false);
  const [endError, setEndError] = useState("");

  useEffect(() => {
    if (localVideoRef.current) {
      localVideoRef.current.srcObject = localStream;
      if (localStream) localVideoRef.current.play().catch(() => {});
    }
  }, [localStream]);
  useEffect(() => {
    if (remoteVideoRef.current) {
      remoteVideoRef.current.srcObject = remoteStream;
      if (remoteStream) remoteVideoRef.current.play().catch(() => {});
    }
    if (remoteAudioRef.current) {
      remoteAudioRef.current.srcObject = remoteStream;
      if (remoteStream) remoteAudioRef.current.play().catch(() => {});
    }
  }, [remoteStream]);
  useEffect(() => {
    if (status !== "Connected") return undefined;
    const timer = window.setInterval(() => setElapsedSeconds((value) => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, [status]);

  const handleEndCall = async () => {
    if (!appointmentId) {
      onEnd();
      return;
    }
    try {
      setEnding(true);
      setEndError("");
      await updateConsultation(appointmentId, "end");
      onEnd();
    } catch (endCallError) {
      setEndError(endCallError.message || "Could not end consultation. Please try again.");
    } finally {
      setEnding(false);
    }
  };

  const buttonStyle = "relative flex h-[70px] w-[70px] shrink-0 cursor-pointer items-center justify-center rounded-full hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-50";
  return (
    <section className="min-w-0 rounded-2xl bg-himalayan-white p-[10px]">
      <div className="overflow-hidden rounded-2xl bg-thamar-black">
        <div className="flex items-center justify-between gap-4 bg-white px-5 py-[15px]">
          <div className="flex items-center gap-3">
            <img src={profileIcon} alt="Doctor" className="h-10 w-10 rounded-full object-cover" />
            <div>
              <p className="font-poppins text-sm font-medium text-black">{appointment?.doctorName || consultation.patientName}</p>
              <p className="font-lato text-xs capitalize text-dim-grey">{typeLabel} consultation</p>
            </div>
          </div>
          <p className="font-lato text-sm text-black">{formatElapsed(elapsedSeconds)}</p>
        </div>

        {callType === "audio" && <audio ref={remoteAudioRef} autoPlay playsInline className="hidden" aria-label="Doctor audio" />}

        <div className="px-4 pb-12 pt-6 sm:px-[65px] sm:pt-[70px]">
          <div className="relative flex aspect-[10/7] w-full flex-col items-center justify-center gap-4 overflow-hidden rounded-[10px] bg-blue-whale">
            {callType === "video" && remoteStream && <video ref={remoteVideoRef} autoPlay playsInline className="absolute inset-0 h-full w-full object-cover" aria-label="Doctor video" />}
            {callType === "video" && !remoteStream && <>
              <img src={personIcon} alt="" className="h-16 w-16 object-contain sm:h-20 sm:w-20" />
              <p className="font-lato text-base text-white">{status}</p>
            </>}
            {callType === "audio" && <>
              <img src={personIcon} alt="" className="h-16 w-16 object-contain sm:h-20 sm:w-20" />
              <p className="font-lato text-base text-white">{status}</p>
            </>}
            {callType === "video" && localStream && <video ref={localVideoRef} autoPlay muted playsInline className="absolute bottom-3 right-3 z-10 h-24 w-36 rounded-lg border border-white/50 bg-black object-cover sm:h-32 sm:w-48" aria-label="Your video preview" />}
            {error && <p role="alert" className="absolute left-3 right-3 top-3 z-20 m-0 rounded-md bg-red-900/90 p-2 text-center font-lato text-sm text-white">{error}</p>}
            {endError && <p role="alert" className="absolute bottom-3 left-3 right-3 z-20 m-0 rounded-md bg-red-900/90 p-2 text-center font-lato text-sm text-white">{endError}</p>}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-5 sm:gap-9">
            {callType === "video" && <button type="button" onClick={flipCamera} disabled={!localStream} aria-label={facingMode === "environment" ? "Switch to front camera" : "Switch to rear camera"} className={buttonStyle + " bg-lilac-murmur"}>
              <img src={flipCameraIcon} alt="" className="h-8 w-8" />
            </button>}
            {callType === "video" && <button type="button" onClick={toggleCamera} disabled={!localStream} aria-label={isCameraOff ? "Turn camera on" : "Turn camera off"} aria-pressed={isCameraOff} className={buttonStyle + (isCameraOff ? " bg-light-pink-rose" : " bg-lilac-murmur")}>
              <img src={videoIcon} alt="" className="h-8 w-8" />
              {isCameraOff && <span className="absolute h-[3px] w-[42px] rotate-[-45deg] rounded-full bg-white" />}
            </button>}
            <button type="button" onClick={toggleMute} disabled={!localStream} aria-label={isMuted ? "Unmute microphone" : "Mute microphone"} aria-pressed={isMuted} className={buttonStyle + (isMuted ? " bg-light-pink-rose" : " bg-lilac-murmur")}>
              <img src={micIcon} alt="" className="h-8 w-8" />
              {isMuted && <span className="absolute h-[3px] w-[42px] rotate-[45deg] rounded-full bg-white" />}
            </button>
            <button type="button" disabled={ending} onClick={handleEndCall} aria-label="End call" className={buttonStyle + " bg-whero-red"}>
              <img src={hangupIcon} alt="" className="h-8 w-8" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

const ConsultationStep = (props) => {
  const { appointmentId, onBackToLobby } = props;
  const [access, setAccess] = useState("loading");
  useEffect(() => {
    if (!appointmentId) { setAccess("waiting"); return undefined; }
    let active = true;
    getAppointmentById(appointmentId).then((appointment) => {
      if (active) setAccess(String(appointment.status || "").trim().toLowerCase().replace(/[ _-]+/g, "_") === "in_progress" ? "ready" : "waiting");
    }).catch(() => { if (active) setAccess("waiting"); });
    return () => { active = false; };
  }, [appointmentId]);
  if (access === "loading") return <p role="status">Checking consultation status…</p>;
  if (access !== "ready") return <div role="status" className="rounded-xl bg-himalayan-white p-5 font-lato text-dim-grey">
    <p>Please wait for your doctor to start the consultation.</p>
    <button type="button" onClick={onBackToLobby} className="mt-3 text-biloxi-blue underline">Return to lobby</button>
  </div>;
  const typeLabel = String(props.appointment?.consultationType || "video").toLowerCase();
  return typeLabel.includes("chat") ? <PatientChatConsultation {...props} /> : <CallConsultationStep {...props} />;
};

export default ConsultationStep;

