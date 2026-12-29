import { ErrorMessage, Field, Form, Formik } from "formik";
import ActionButton from "./ActionButton";
import PanelCard from "../common/PanelCard";
import { FIELD_ERROR, FIELD_GROUP, FIELD_INPUT, FIELD_LABEL, FIELD_TEXTAREA } from "../common/fieldStyles";
import { diagnosisInitialValues } from "../../../formik/initialValues/prescription.initialvalues";
import { diagnosisSchema } from "../../../formik/validationSchema/prescription.validation";

// The three fields of the card, in order
const DIAGNOSIS_FIELDS = [
    { name: "diagnosis", label: "Diagnosis (ICD Code)", placeholder: "Type Diagnosis" },
    { name: "treatmentPlan", label: "Treatment Plan (Optional)", placeholder: "Enter Treatment Plan" },
    { name: "clinicalNotes", label: "Clinical Notes", placeholder: "Enter Clinical Notes", as: "textarea" },
];

const DiagnosisForm = ({ initialValues = diagnosisInitialValues, onSave, saving = false }) => {
    return (
        <PanelCard title="Diagnosis and Notes">
            <Formik
                enableReinitialize
                initialValues={initialValues}
                validationSchema={diagnosisSchema}
                onSubmit={onSave || (() => {})}
            >
                {() => (
                    <Form noValidate className="flex flex-col gap-5">
                        {DIAGNOSIS_FIELDS.map(({ name, label, placeholder, as }) => (
                            <div key={name} className={FIELD_GROUP}>
                                <label htmlFor={name} className={FIELD_LABEL}>
                                    {label}
                                </label>
                                <Field
                                    as={as}
                                    id={name}
                                    name={name}
                                    type={as ? undefined : "text"}
                                    rows={as ? 3 : undefined}
                                    placeholder={placeholder}
                                    className={as ? FIELD_TEXTAREA : FIELD_INPUT}
                                />
                                <ErrorMessage name={name} component="p" className={FIELD_ERROR} />
                            </div>
                        ))}

                        <div className="flex flex-wrap items-center gap-4">
                            <ActionButton type="submit" disabled={saving}>{saving ? "Saving…" : "Save Diagnosis"}</ActionButton>
                        </div>
                    </Form>
                )}
            </Formik>
        </PanelCard>
    );
};

export default DiagnosisForm;
