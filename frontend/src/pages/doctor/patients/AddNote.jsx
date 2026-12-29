import { addNoteInitialValues } from "../../../formik/initialValues/AddNote.initialvalues";
import { validateAddNote } from "../../../formik/validationSchema/AddNote.validation";
//imports
import { Formik, Form, Field, ErrorMessage } from "formik";
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createPatientNote } from "../../../services/doctor/patientsService";
import { authStore } from "../../../services/store/authStore";

import Button from "../../../components/common/Button";

import blueCalendar from "../../../assets/icons/doctor/bluecalender.svg";
import blueClock from "../../../assets/icons/doctor/blueclock.svg";

// Shared styling for each patient-detail row.
const ROW =
    "flex min-h-[89px] flex-col justify-center gap-3 border-b border-bellflower-blue px-5 py-[15px] last:border-b-0 2xl:gap-[18px]";

// Shared styling for detail labels.
const LABEL = "font-lato text-base font-medium text-dim-grey 2xl:text-[18px]";

// Shared styling for displayed detail values.
const VALUE = "break-words font-lato text-base font-normal text-black";

const AddNote = () => {
    const location = useLocation();
    const navigate = useNavigate();

    // Gets the patient object passed through navigation state.
    const selectedPatient = location.state?.patient;
    const [submitError, setSubmitError] = useState("");
    const queryClient = useQueryClient();
    const saveNote = useMutation({
        mutationFn: ({ patientId, note }) => createPatientNote(patientId, note),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["doctor", "patient-notes", authStore.getSession()?.sessionId, selectedPatient.id] });
            navigate(`/doctor/patients/${selectedPatient.id}`, { state: { notice: "Note saved." } });
        },
        onError: (error) => setSubmitError(error.message || "Could not save note."),
    });

    const doctor = authStore.getSession()?.user;
    const now = new Date();
    const details = {
        name: selectedPatient?.name || "No patient selected",
        id: selectedPatient?.id || "—",
        date: new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(now),
        time: new Intl.DateTimeFormat("en-IN", { timeStyle: "short" }).format(now),
        doctor: [doctor?.first_name, doctor?.last_name].filter(Boolean).join(" ") || "Signed-in doctor",
    };

    // Returns to the previous page when Cancel is clicked.
    const handleCancel = () => navigate(-1);

    return (
        // Formik manages the note field, validation and submission.
        <Formik
            initialValues={addNoteInitialValues}
            validate={validateAddNote}
            onSubmit={({ note }, { setSubmitting }) => {
                setSubmitError("");
                if (!selectedPatient?.id) {
                    setSubmitError("Open Add Note from a patient profile first.");
                    setSubmitting(false);
                    return;
                }
                saveNote.mutate({ patientId: selectedPatient.id, note }, { onSettled: () => setSubmitting(false) });
            }}
        >
            {({ isSubmitting }) => (
                <Form noValidate className="w-full min-w-0">
                    <section className="rounded-2xl bg-himalayan-white px-3 py-4 sm:px-5 2xl:px-5 2xl:pb-5 2xl:pt-5">

                        {/* Heading for the patient details section. */}
                        <h2 className="flex min-h-[49px] items-center px-1 font-poppins text-lg font-medium text-black 2xl:text-[20px]">
                            Patient Details
                        </h2>

                        <div className="mt-5 rounded-[14px] bg-white px-2.5 pb-5">

                            {/* Displays the patient's name. */}
                            <div className={ROW}>
                                <p className={LABEL}>Patient Name</p>
                                <p className={VALUE}>{details.name}</p>
                            </div>

                            {/* Displays the appointment date and time with icons. */}
                            <div className={ROW}>
                                <p className={LABEL}>Date &amp; Time</p>

                                <div className="flex flex-wrap items-center gap-x-[18px] gap-y-3">
                                    <span className="flex items-center gap-3">
                                        <img
                                            src={blueCalendar}
                                            alt=""
                                            aria-hidden="true"
                                            className="h-6 w-6 shrink-0 object-contain"
                                        />
                                        <span className={VALUE}>{details.date}</span>
                                    </span>

                                    <span className="flex items-center gap-3">
                                        <img
                                            src={blueClock}
                                            alt=""
                                            aria-hidden="true"
                                            className="h-6 w-6 shrink-0 object-contain"
                                        />
                                        <span className={VALUE}>{details.time}</span>
                                    </span>
                                </div>
                            </div>

                            {/* Displays the doctor's name. */}
                            <div className={ROW}>
                                <p className={LABEL}>Doctor Name</p>
                                <p className={VALUE}>{details.doctor}</p>
                            </div>
                        </div>

                        {/* Note input section. */}
                        <div className="mt-6 flex flex-col gap-2.5 2xl:mt-8">
                            <label
                                htmlFor="patient-note"
                                className="font-poppins text-base font-normal text-black 2xl:text-[18px]"
                            >
                                Note
                            </label>

                            {/* Formik Field automatically manages the textarea value. */}
                            <Field
                                as="textarea"
                                id="patient-note"
                                name="note"
                                maxLength={500}
                                placeholder="Add Note"
                                className="h-[108px] w-full resize-none rounded-[12px] border border-shadow-gargoyle-alt-1 bg-white px-4 py-[15px] font-poppins text-sm font-normal leading-6 text-dove-grey outline-none placeholder:text-dove-grey focus-visible:ring-2 focus-visible:ring-biloxi-blue/40 sm:pl-[26px] sm:text-base"
                            />
                            {submitError && <p role="alert" className="font-lato text-sm text-red-600">{submitError}</p>}

                            {/* Displays the validation error when one exists. */}
                            <ErrorMessage
                                name="note"
                                component="p"
                                className="font-lato text-sm text-red-600"
                            />
                        </div>
                    </section>

                    {/* Save and Cancel buttons. */}
                    <div className="mt-6 flex flex-col items-center gap-[15px] sm:flex-row sm:justify-center sm:gap-[22px] 2xl:mt-10">

                        {/* Submits the Formik form. */}
                        <Button
                            type="submit"
                            disabled={isSubmitting}
                            variant="unstyled"
                            size="unstyled"
                            shine
                            className="h-[54px] w-full cursor-pointer rounded-[15px] bg-biloxi-blue font-lato text-base font-normal text-white transition-colors hover:bg-primaryBlueHover sm:h-[60px] sm:w-[218px] sm:text-xl"
                        >
                            Save
                        </Button>

                        {/* Navigates back to the previous page. */}
                        <Button
                            type="button"
                            variant="unstyled"
                            size="unstyled"
                            shine
                            onClick={handleCancel}
                            className="h-[54px] w-full cursor-pointer rounded-[15px] border border-biloxi-blue bg-biloxi-blue/5 font-lato text-base font-normal text-biloxi-blue transition-colors hover:bg-biloxi-blue/10 sm:h-[60px] sm:w-[218px] sm:text-xl"
                        >
                            Cancel
                        </Button>
                    </div>
                </Form>
            )}
        </Formik>
    );
};

export default AddNote;
