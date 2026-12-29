import { useState } from "react";
import { Field, Form, Formik } from "formik";
import TagList from "../appointments/TagList";

// Label above each field: Poppins Medium 18px, grey
const LABEL_CLASSES =
    "font-poppins text-base font-medium leading-6 text-santas-grey 640:text-lg 640:leading-[27px]";

// Look shared by the three text fields (each one writes its own <Field>)
const NOTE_FIELD =
    "w-full rounded-[10.5px] border border-lilac-murmur bg-dr-white px-2.5 font-lato text-sm text-sambucus caret-black outline-none placeholder:text-sambucus focus:border-azul max-[299px]:text-xs 640:px-3 640:text-base";

// One labelled section of the card (2px divider below unless it is the last one)
const Section = ({ label, htmlFor, children, className = "" }) => (
    <div
        className={`flex flex-col gap-2 border-b-2 border-bellflower-blue pb-[18px] pt-[27px] first:pt-[22px] last:border-b-0 last:pb-[30px] ${className}`}
    >
        <label htmlFor={htmlFor} className={LABEL_CLASSES}>
            {label}
        </label>
        {children}
    </div>
);

const NotesPanel = ({ patient, saved, onSave, saveStatus }) => {
    // What the doctor already typed; read once when the tab opens (typing is kept by Formik)
    const [initialValues] = useState(() => ({
        clinicalNotes: saved.clinicalNotes ?? "",
        diagnosis: saved.diagnosis ?? "",
        chiefComplaint: saved.chiefComplaint ?? patient.chiefComplaint,
    }));

    return (
        <Formik initialValues={initialValues} enableReinitialize onSubmit={() => {}}>
            {({ handleChange }) => {
                // Formik keeps the typed value; the same change is auto-saved
                const autoSave = (event) => {
                    handleChange(event);
                    onSave(event.target.name, event.target.value);
                };

                return (
                    <Form noValidate className="rounded-2xl bg-white px-3 640:px-[11px]">
                        <Section label="Clinical Notes" htmlFor="clinical-notes" className="!pb-1.5">
                            <div className="flex flex-col gap-3.5">
                                <Field
                                    as="textarea"
                                    id="clinical-notes"
                                    name="clinicalNotes"
                                    maxLength={2000}
                                    placeholder="Enter consultation notes..."
                                    onChange={autoSave}
                                    onBlur={(event) => onSave(event.target.name, event.target.value)}
                                    className={`${NOTE_FIELD} h-[109px] resize-none py-3`}
                                />
                                <p className="m-0 font-poppins text-base font-medium leading-6 text-dim-grey 640:text-lg 640:leading-[27px]">
                                    {saveStatus || "Notes save as you edit"}
                                </p>
                            </div>
                        </Section>

                        <Section label="Diagnosis" htmlFor="diagnosis">
                            <Field
                                id="diagnosis"
                                name="diagnosis"
                                type="text"
                                maxLength={200}
                                placeholder="Enter diagnosis (with ICD code)..."
                                onChange={autoSave}
                                onBlur={(event) => onSave(event.target.name, event.target.value)}
                                className={`${NOTE_FIELD} h-[57px]`}
                            />
                        </Section>

                        <Section label="Chief Complaint" htmlFor="chief-complaint">
                            <Field
                                id="chief-complaint"
                                name="chiefComplaint"
                                type="text"
                                maxLength={200}
                                onChange={autoSave}
                                onBlur={(event) => onSave(event.target.name, event.target.value)}
                                className={`${NOTE_FIELD} h-[57px]`}
                            />
                        </Section>

                        <Section label="Patient Allergies" htmlFor="patient-allergies">
                            <div
                                id="patient-allergies"
                                className="rounded-[10.5px] border border-lilac-murmur bg-dr-white px-3 py-3"
                            >
                                <TagList items={patient.allergies} />
                            </div>
                        </Section>
                    </Form>
                );
            }}
        </Formik>
    );
};

export default NotesPanel;
