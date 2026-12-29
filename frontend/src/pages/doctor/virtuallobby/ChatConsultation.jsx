import { useEffect, useState } from "react";
import ChatStage from "../../../components/doctor/virtuallobby/ChatStage";
import ConsultationPage from "../../../components/doctor/virtuallobby/ConsultationPage";
import { getAppointmentMessages, sendAppointmentMessage } from "../../../services/doctor/lobbyService";

const toMessage = (message) => ({
  id: message.id,
  sender: String(message.senderRole || "patient").toLowerCase() === "doctor" ? "doctor" : "patient",
  text: message.message || "",
  time: new Date(message.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false }),
});

const ChatSession = ({ patient, onEnd }) => {
  const [messages, setMessages] = useState([]);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    const refresh = () => getAppointmentMessages(patient.appointmentId)
      .then((result) => { if (active) { setMessages((result || []).map(toMessage)); setError(""); } })
      .catch((loadError) => { if (active) setError(loadError.message || "Could not load appointment messages."); });
    refresh();
    const timer = window.setInterval(refresh, 2500);
    return () => { active = false; window.clearInterval(timer); };
  }, [patient.appointmentId]);
  const handleSend = async (text) => {
    try {
      const result = await sendAppointmentMessage(patient.appointmentId, text);
      setMessages((result || []).map(toMessage));
      setError("");
    } catch (sendError) { setError(sendError.message || "Could not send message."); }
  };
  return <>{error && <p role="alert" className="m-2 rounded-md bg-red-900/90 p-2 text-center font-lato text-sm text-white">{error}</p>}<ChatStage messages={messages} patientAvatar={patient.avatar} onSend={handleSend} onEnd={onEnd} /></>;
};

const ChatConsultation = () => <ConsultationPage type="chat">{({ patient, endConsultation }) => <ChatSession patient={patient} onEnd={endConsultation} />}</ConsultationPage>;
export default ChatConsultation;
