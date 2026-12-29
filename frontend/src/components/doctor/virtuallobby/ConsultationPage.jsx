import { Navigate, useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { MissingPage } from "../common/BackLink";
import SessionLayout from "./SessionLayout";
import patientAvatar from "../../../assets/images/doctor/patient_avatar.png";
import { completeAppointment, getLobbyQueue, startAppointment } from "../../../services/doctor/lobbyService";
import { getDoctorAppointment } from "../../../services/doctor/appointmentService";
import { useConsultationEndSync } from "../../../hooks/useConsultationEndSync";

const LOBBY_PATH = "/doctor/virtuallobby";
const getConsultationPath = (patient) => `${LOBBY_PATH}/${patient.type}/${patient.id}`;

const useConsultation = (expectedType) => {
    const { lobbyId } = useParams();
    const navigate = useNavigate();

    const [patient, setPatient] = useState(null);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState("");
    const isWrongType = Boolean(patient) && patient.type !== expectedType;
    useConsultationEndSync(patient?.appointmentId, getDoctorAppointment, () => navigate(LOBBY_PATH, { replace: true }));

    useEffect(() => {
        let mounted = true;
        getLobbyQueue().then(async (result) => {
            if (!mounted) return;
            const found = result.items?.find((entry) => entry.id === lobbyId);
            if (!found) throw new Error("This appointment is not in today's consultation queue.");
            const current = { ...found, avatar: patientAvatar };
            if (found.appointmentStatus !== "in_progress") await startAppointment(found.appointmentId);
            if (mounted) setPatient(current);
        }).catch((error) => { if (mounted) setLoadError(error.message || "Could not load this consultation."); })
            .finally(() => { if (mounted) setLoading(false); });
        return () => { mounted = false; };
    }, [lobbyId]);

    // Finish: back to the lobby
    const endConsultation = async () => {
        try { if (patient) await completeAppointment(patient.appointmentId); }
        catch (error) { setLoadError(error.message || "Could not complete this appointment."); return false; }
        navigate(LOBBY_PATH);
        return true;
    };

    return {
        patient,
        loading,
        loadError,
        isWrongType,
        endConsultation,
    };
};

const ConsultationPage = ({ type, children }) => {
    const { patient, loading, loadError, isWrongType, endConsultation } = useConsultation(type);

    if (loading) return <p role="status" className="font-lato text-dim-grey">Loading consultation…</p>;

    // Unknown patient or already finished -> message
    if (!patient) {
        return (
            <MissingPage backTo={LOBBY_PATH}>
                {loadError || "This consultation is not available. The patient may have left the waiting queue."}
            </MissingPage>
        );
    }

    // The patient uses another call type -> open the matching page
    if (isWrongType) return <Navigate to={getConsultationPath(patient)} replace />;

    return (
        <SessionLayout patient={patient}>
            {children({ patient, endConsultation })}
        </SessionLayout>
    );
};

export default ConsultationPage;
