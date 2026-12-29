import { useCallback, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import WaitingQueue from "../../../components/doctor/virtuallobby/WaitingQueue";
import PatientInfoPanel from "../../../components/doctor/virtuallobby/PatientInfoPanel";
import LobbyActions from "../../../components/doctor/virtuallobby/LobbyActions";
import NoShowModal from "../../../components/modal/NoShowModal";
import patientAvatar from "../../../assets/images/doctor/patient_avatar.png";
import { getMessagesLink, getProfileLink } from "../../../utils/doctor/usePatientNavigation";
import { getLobbyQueue, markAppointmentNoShow } from "../../../services/doctor/lobbyService";

const getConsultationPath = (patient) => `/doctor/virtuallobby/${patient.type}/${patient.id}`;
const findLobbyEntry = (queue, routeState) => {
    const { lobbyId, appointmentId, patientName } = routeState ?? {};
    const normalizedId = (value) => {
        if (value == null || value === "") return "";
        const match = String(value).match(/^(?:APT-)?0*(\d+)$/i);
        return match ? String(Number(match[1])) : String(value);
    };
    const wantedId = normalizedId(lobbyId || appointmentId);
    return queue.find((entry) =>
        (wantedId && normalizedId(entry.id) === wantedId) ||
        (appointmentId && normalizedId(entry.appointmentId) === wantedId) ||
        (patientName && entry.name.toLowerCase() === patientName.trim().toLowerCase())
    );
};

const VirtualLobby = () => {
    // Another page (Appointments, Notifications) can ask for a patient to be selected
    const { state: routeState } = useLocation();

    const [queue, setQueue] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Patient picked by the doctor (null until a card is clicked)
    const [pickedId, setPickedId] = useState(null);
    // Confirmation popup of "Mark No-Show"
    const [isNoShowOpen, setIsNoShowOpen] = useState(false);

    const loadQueue = useCallback(async (showLoading = true) => {
        if (showLoading) setLoading(true);
        setError("");
        try {
            const result = await getLobbyQueue();
            setQueue((result.items || []).map((patient) => ({ ...patient, avatar: patientAvatar })));
        } catch (loadError) {
            setError(loadError.message || "Could not load the waiting queue.");
        } finally {
            if (showLoading) setLoading(false);
        }
    }, []);

    useEffect(() => {
        const timer = window.setTimeout(() => { void loadQueue(); }, 0);
        return () => window.clearTimeout(timer);
    }, [loadQueue]);
    useEffect(() => {
        const timer = window.setInterval(() => loadQueue(false), 10000);
        return () => window.clearInterval(timer);
    }, [loadQueue]);

    // The patient shown in the Patient Information panel: the one picked, else the one
    // asked for by the previous page, else the first in the queue (also after a removal)
    const selectedPatient =
        queue.find((patient) => patient.id === pickedId) ?? findLobbyEntry(queue, routeState) ?? queue[0] ?? null;

    return (
        <div className="grid grid-cols-1 items-start gap-4 1280:grid-cols-[751fr_772fr]">
            <div>
                {loading && <p role="status" className="mb-3 font-lato text-sm text-dim-grey">Loading today's appointments…</p>}
                {error && <div role="alert" className="mb-3 flex items-center justify-between gap-3 rounded-lg bg-red-50 p-3 font-lato text-sm text-red-700"><span>{error}</span><button type="button" onClick={loadQueue} className="font-bold underline">Retry</button></div>}
                <WaitingQueue queue={queue} selectedId={selectedPatient?.id ?? null} onSelect={setPickedId} />
            </div>

            <div className="flex flex-col gap-4 1536:gap-[25px]">
                <PatientInfoPanel patient={selectedPatient} />
                <LobbyActions
                    disabled={!selectedPatient}
                    noShowDisabled={selectedPatient?.appointmentStatus === "in_progress"}
                    startLink={selectedPatient && { to: getConsultationPath(selectedPatient) }}
                    messageLink={selectedPatient && getMessagesLink(selectedPatient)}
                    profileLink={selectedPatient && getProfileLink(selectedPatient)}
                    onMarkNoShow={() => setIsNoShowOpen(true)}
                />
            </div>

            {isNoShowOpen && selectedPatient && (
                <NoShowModal
                    onClose={() => setIsNoShowOpen(false)}
                    onConfirm={async () => {
                        try {
                            await markAppointmentNoShow(selectedPatient.appointmentId);
                            setIsNoShowOpen(false);
                            setPickedId(null);
                            await loadQueue();
                        } catch (actionError) {
                            setError(actionError.message || "Could not update appointment.");
                        }
                    }}
                />
            )}
        </div>
    );
};

export default VirtualLobby;
