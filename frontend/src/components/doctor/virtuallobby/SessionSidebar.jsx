import { useEffect, useRef, useState } from "react";
import NotesPanel from "./NotesPanel";
import ActionsPanel from "./ActionsPanel";
import { saveAppointmentNotes } from "../../../services/doctor/lobbyService";

// Tabs of the right panel: [value, label]
const TABS = [
    ["notes", "Notes"],
    ["actions", "Actions"],
];

const SessionSidebar = ({ patient }) => {
    const [activeTab, setActiveTab] = useState("notes");
    // Notes typed so far; kept here so they survive a switch to the Actions tab
    const [notes, setNotes] = useState({
        clinicalNotes: patient.clinicalNotes || "",
        diagnosis: patient.diagnosis || "",
        chiefComplaint: patient.chiefComplaint || "",
    });
    const [saveStatus, setSaveStatus] = useState("");
    const timers = useRef({});
    const fields = { clinicalNotes: "clinical_notes", diagnosis: "diagnosis", chiefComplaint: "chief_complaint" };
    const saveNote = (field, value) => {
        setNotes((previous) => ({ ...previous, [field]: value }));
        setSaveStatus("Saving…");
        clearTimeout(timers.current[field]);
        timers.current[field] = setTimeout(async () => {
            try {
                await saveAppointmentNotes(patient.appointmentId, fields[field], value);
                setSaveStatus("Saved");
            } catch (error) {
                setSaveStatus(error.message || "Could not save notes");
            }
        }, 450);
    };
    useEffect(() => () => Object.values(timers.current).forEach(clearTimeout), []);

    return (
        <section aria-label="Consultation details" className="flex flex-col gap-4 rounded-2xl bg-himalayan-white p-2.5 640:gap-[42px] 640:px-[23px] 640:pb-[38px] 640:pt-[14px]">
            <div
                role="tablist"
                aria-label="Consultation sections"
                className="flex overflow-hidden rounded-[20px] border border-dim-grey bg-white"
            >
                {TABS.map(([value, label]) => (
                    <button
                        key={value}
                        type="button"
                        role="tab"
                        aria-selected={activeTab === value}
                        onClick={() => setActiveTab(value)}
                        className={`h-14 flex-1 cursor-pointer font-lato text-lg font-medium transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-biloxi-blue 640:h-[62px] ${activeTab === value ? "bg-azul text-white" : "bg-white text-sambucus hover:bg-himalayan-white"
                            }`}
                    >
                        {label}
                    </button>
                ))}
            </div>

            {activeTab === "notes" ? (
                <NotesPanel
                    patient={patient}
                    saved={notes}
                    onSave={saveNote}
                    saveStatus={saveStatus}
                />
            ) : (
                <ActionsPanel patient={patient} />
            )}
        </section>
    );
};

export default SessionSidebar;
