//imports
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { authStore } from "../../../services/store/authStore";
import { getPatientAppointments, getPatientNotes } from "../../../services/doctor/patientsService";
import { listPatientPrescriptions } from "../../../services/doctor/prescriptionService";
import { rescheduleDoctorAppointment } from "../../../services/doctor/appointmentService";
import { useNavigate } from "react-router-dom";
import CalendarModal from "../../../components/modal/CalendarModal";
import Modal, { MODAL_BUTTON_SOLID } from "../../../components/modal/Modal";
import { addDays } from "../../../utils/doctor/dateUtils";

import OverviewTab from "../../../components/doctor/patients/OverviewTab";
import PatientHistoryCard from "../../../components/doctor/patients/PatientHistoryCard";
import PatientNotesCard from "../../../components/doctor/patients/PatientNotesCard";
import PatientQuickActions from "../../../components/doctor/patients/PatientQuickActions";
import PatientSummaryCard from "../../../components/doctor/patients/PatientSummaryCard";
import PatientTabs from "../../../components/doctor/patients/PatientTabs";


import Appointment from "./Appointment";
import Contactinfo from "./Contactinfo";
import Prescription from "./Prescription";
import Report from "./Report";

// Returns the prescription workspace path for the selected patient.
const getWorkspacePath = (patientId) =>
    `/doctor/prescriptions/${patientId}`;

const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());

const PrescriptionDetailsModal = ({ prescription, onClose }) => (
    <Modal title="Prescription details" onClose={onClose} showClose>
        <dl className="m-0 grid gap-4 font-lato text-sm text-charcoal-gray sm:grid-cols-2">
            <div><dt className="font-semibold">Date</dt><dd className="m-0 mt-1">{prescription.date || "—"}</dd></div>
            <div><dt className="font-semibold">Prescribed by</dt><dd className="m-0 mt-1">{prescription.provider || "—"}</dd></div>
            <div><dt className="font-semibold">Diagnosis</dt><dd className="m-0 mt-1">{prescription.diagnosis || "—"}</dd></div>
            <div><dt className="font-semibold">Status</dt><dd className="m-0 mt-1">{prescription.status || "—"}</dd></div>
            <div className="sm:col-span-2"><dt className="font-semibold">Treatment plan</dt><dd className="m-0 mt-1 whitespace-pre-wrap">{prescription.treatment_plan || "—"}</dd></div>
            <div className="sm:col-span-2"><dt className="font-semibold">Clinical notes</dt><dd className="m-0 mt-1 whitespace-pre-wrap">{prescription.clinical_notes || "—"}</dd></div>
            <div className="sm:col-span-2"><dt className="font-semibold">Medications</dt><dd className="m-0 mt-1">{prescription.medications?.length ? prescription.medications.map((medicine) => `${medicine.name}${medicine.dosage ? ` — ${medicine.dosage}` : ""}${medicine.frequency ? `, ${medicine.frequency}` : ""}${medicine.duration ? ` for ${medicine.duration}` : ""}`).join("; ") : "No medications listed."}</dd></div>
        </dl>
        <button type="button" onClick={onClose} className={`${MODAL_BUTTON_SOLID} self-end bg-biloxi-blue`}>Close</button>
    </Modal>
);

// Static tabs displayed in the Patient Overview section.
const patientTabs = [
    ["overview", "Overview"],
    ["appointments", "Appointments"],
    ["prescriptions", "Prescriptions"],
    ["reports", "Reports"],
    ["contact", "Contact Information"],
];

// Main Patient Overview page.
const PatientOverview = ({
    patient,
    onAction,
    onBack,
    initialTab = "overview",
}) => {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [activeTab, setActiveTab] = useState(initialTab);
    const [reschedulingAppointment, setReschedulingAppointment] = useState(null);
    const [rescheduleError, setRescheduleError] = useState("");
    const [viewingPrescription, setViewingPrescription] = useState(null);

    const current = patient;
    const history = useQuery({
        queryKey: ["doctor", "patient-appointments", authStore.getSession()?.sessionId, current.id],
        queryFn: ({ signal }) => getPatientAppointments(current.id, signal),
        enabled: activeTab === "appointments" || activeTab === "overview",
        staleTime: 0,
        gcTime: 0,
        retry: false,
    });
    const notes = useQuery({
        queryKey: ["doctor", "patient-notes", authStore.getSession()?.sessionId, current.id],
        queryFn: ({ signal }) => getPatientNotes(current.id, signal),
        retry: false,
    });
    const prescriptionHistory = useQuery({
        queryKey: ["doctor", "patient-prescriptions", authStore.getSession()?.sessionId, current.id],
        queryFn: () => listPatientPrescriptions(current.id),
        enabled: activeTab === "prescriptions",
        retry: false,
    });
    const appointmentRows = (history.data || []).map((row) => ({
        id: row.id,
        scheduledAt: row.scheduled_at,
        dateTime: row.scheduled_at ? new Intl.DateTimeFormat("en-IN", {
            dateStyle: "medium", timeStyle: "short",
        }).format(new Date(row.scheduled_at)) : "—",
        provider: [row.provider_first_name, row.provider_last_name].filter(Boolean).join(" "),
        type: { video: "Video call", audio: "Audio call", chat: "Chat", in_person: "In-person" }[
            row.consultation_type?.toLowerCase()
        ] || row.consultation_type,
        status: row.status?.toLowerCase() === "no_show" ? "No-show"
            : row.status?.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase()),
    }));
    const historyRows = [
        ...(history.data || []).map((row) => ({ at: row.scheduled_at, text: `${row.status?.replaceAll("_", " ") || "Appointment"} ${row.consultation_type?.replaceAll("_", " ") || "consultation"}` })),
    ].sort((a, b) => new Date(b.at || 0) - new Date(a.at || 0)).slice(0, 3).map((row) => [
        row.at ? new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(new Date(row.at)) : "—",
        row.text,
    ]);
    const prescriptionRows = (prescriptionHistory.data || []).map((row) => ({
        ...row,
        date: row.prescription_date ? new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(new Date(row.prescription_date)) : "—",
        medication: row.medication || "No medication listed",
        status: String(row.status || "active").toLowerCase() === "active" ? "Active" : "Cancelled",
        refill: "Not Applicable",
    }));
    const reschedule = useMutation({
        mutationFn: ({ appointment, date }) => {
            const old = new Date(appointment.scheduledAt);
            const [year, month, day] = date.split("-").map(Number);
            const local = new Date(year, month - 1, day, old.getHours(), old.getMinutes());
            return rescheduleDoctorAppointment(appointment.id, local.toISOString());
        },
        onSuccess: () => {
            setReschedulingAppointment(null);
            setRescheduleError("");
            queryClient.invalidateQueries({ queryKey: ["doctor", "patient-appointments"] });
            queryClient.invalidateQueries({ queryKey: ["doctor-appointments"] });
        },
        onError: (error) => setRescheduleError(error.message || "Could not reschedule appointment."),
    });

    // Handles the quick actions.
    const handleAction = (name) => {
        if (name === "Add Note") {
            navigate("/doctor/add-note", {
                state: { patient: current },
            });
            return;
        }

        if (name === "Send Message") {
            navigate("/doctor/messages", {
                state: { patientId: current.id },
            });
            return;
        }

        // Open the live API-backed lobby and ask it to select this patient.
        if (name === "Start Consultation") {
            navigate("/doctor/virtuallobby", { state: { patientName: current.name } });
            return;
        }

        // Opens the prescription page.
        if (name === "Add Prescription" && !onAction) {
            navigate(getWorkspacePath(current.id));
            return;
        }

        if (onAction) {
            onAction(name, patient);
            return;
        }
    };

    return (
        <div className="flex w-full min-w-0 max-w-full flex-col gap-4 2xl:gap-[30px]">
            {/* Navigates back to the Patients page. */}
            {onBack && (
                <button
                    type="button"
                    onClick={onBack}
                    className="w-fit cursor-pointer font-poppins text-base font-medium text-cyan-cornflower-blue hover:underline sm:text-base"
                >
                    Back to Patients
                </button>
            )}

            {/* Patient summary, quick actions and patient history. */}
            <section className="grid w-full min-w-0 grid-cols-1 gap-3 min-[1300px]:grid-cols-[minmax(0,1128fr)_minmax(0,369fr)] min-[1300px]:gap-4">
                <div className="flex min-w-0 flex-col gap-3">
                    <div className="grid items-start gap-3 min-[900px]:grid-cols-[minmax(0,588fr)_minmax(0,526fr)] min-[1300px]:gap-4">
                        <PatientSummaryCard patient={current} />
                        <PatientQuickActions onAction={handleAction} />
                    </div>
                    <PatientNotesCard key={current.id} notes={notes} />
                </div>
                <PatientHistoryCard rows={historyRows} emptyMessage={history.isError ? "Could not load patient history." : history.isPending ? "Loading patient history…" : undefined} />
            </section>

            {/* Available patient tabs. */}
            <PatientTabs
                tabs={patientTabs}
                active={activeTab}
                onChange={setActiveTab}
            />

            {/* Displays the content of the selected tab. */}
            <div className="w-full min-w-0">
                {activeTab === "overview" && <OverviewTab patient={current} />}
                {activeTab === "appointments" && (history.isPending ? <p role="status">Loading appointments…</p>
                    : history.isError ? <p role="alert">Could not load appointment history.</p>
                    : <>
                        {rescheduleError && <p role="alert" className="mb-3 text-sm text-red-700">{rescheduleError}</p>}
                        <Appointment
                            rows={appointmentRows}
                            onView={(appointment) => navigate(`/doctor/appointments/${appointment.id}`)}
                            onReschedule={(appointment) => { setRescheduleError(""); setReschedulingAppointment(appointment); }}
                        />
                    </>)}
                {activeTab === "prescriptions" && (prescriptionHistory.isPending ? <p role="status">Loading prescriptions…</p>
                    : prescriptionHistory.isError ? <p role="alert" className="text-red-700">{prescriptionHistory.error.message || "Could not load prescriptions."}</p>
                    : <Prescription rows={prescriptionRows} onView={setViewingPrescription} />)}
                {activeTab === "reports" && <Report key={current.id} patientId={current.id} />}
                {activeTab === "contact" && <Contactinfo patient={current} />}
            </div>
            {reschedulingAppointment && <CalendarModal
                title="Reschedule appointment"
                confirmLabel={reschedule.isPending ? "Rescheduling…" : "Reschedule"}
                value={new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(reschedulingAppointment.scheduledAt))}
                today={today}
                min={today}
                max={addDays(today, 365)}
                onConfirm={(date) => reschedule.mutate({ appointment: reschedulingAppointment, date })}
                onClose={() => { if (!reschedule.isPending) setReschedulingAppointment(null); }}
            />}
            {viewingPrescription && <PrescriptionDetailsModal prescription={viewingPrescription} onClose={() => setViewingPrescription(null)} />}
        </div>
    );
};

export default PatientOverview;
