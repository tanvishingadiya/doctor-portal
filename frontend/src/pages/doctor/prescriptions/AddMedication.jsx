import { ErrorMessage, Field, Form, Formik } from "formik";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import Breadcrumb, { PRESCRIPTIONS_PATH, getMedicationsPath } from "../../../components/doctor/prescriptions/Breadcrumb";
import FormActions from "../../../components/doctor/prescriptions/FormActions";
import PanelCard from "../../../components/doctor/common/PanelCard";
import {
    FIELD_ERROR,
    FIELD_GROUP,
    FIELD_INPUT,
    FIELD_LABEL,
} from "../../../components/doctor/common/fieldStyles";
import FilterDropdown from "../../../components/doctor/appointments/FilterDropdown";
import { medicationInitialValues } from "../../../formik/initialValues/prescription.initialvalues";
import { medicationSchema } from "../../../formik/validationSchema/prescription.validation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useDoctorPrescriptionWorkspace } from "../../../hooks/useDoctorPrescriptionWorkspace";
import { addPatientMedication } from "../../../services/doctor/prescriptionService";

// The shared dropdown wants { value, label } pairs
const MEDICATION_ROUTES = ["Oral", "Intravenous", "Intramuscular", "Subcutaneous", "Topical", "Inhalation"];
const MEDICATION_ROUTE_OPTIONS = MEDICATION_ROUTES.map((route) => ({ value: route, label: route }));

// The fields of the form, in order. `options` -> a dropdown.
const MEDICATION_FIELDS = [
    { name: "name", label: "Medication Name", placeholder: "Search Medication" },
    { name: "dosage", label: "Dosage", placeholder: "Enter Dosage" },
    { name: "frequency", label: "Frequency", placeholder: "Enter Frequency" },
    { name: "duration", label: "Duration", placeholder: "Enter Duration" },
    { name: "route", label: "Route", options: MEDICATION_ROUTE_OPTIONS },
    { name: "instructions", label: "Instructions", placeholder: "Enter Instructions" },
];

const AddMedication = () => {
    const navigate = useNavigate();
    const { patientId } = useParams();
    const { patient, patientQuery } = useDoctorPrescriptionWorkspace(patientId);
    const client = useQueryClient();
    const add = useMutation({ mutationFn: (values) => addPatientMedication(patientId, values), onSuccess: () => { client.invalidateQueries({ queryKey: ["doctor-prescription-medications", patientId] }); client.invalidateQueries({ queryKey: ["doctor-prescription-safety", patientId] }); navigate(getMedicationsPath(patientId)); } });
    if (patientQuery.isLoading) return <p role="status">Loading patient…</p>;
    if (patientQuery.isError || !patient) return <Navigate to={PRESCRIPTIONS_PATH} replace />;

    const medicationsPath = getMedicationsPath(patient.id);

    const handleSubmit = (values) => add.mutate(values);

    return (
        <>
            <Breadcrumb patientId={patient.id} items={[{ label: "Medications", to: medicationsPath }, { label: "Add Medications" }]} />

            <PanelCard title="Add Medications">
                {add.isError && <p role="alert" className="mb-4 text-red-700">{add.error.message}</p>}
                <Formik
                    enableReinitialize
                    initialValues={medicationInitialValues}
                    validationSchema={medicationSchema}
                    onSubmit={handleSubmit}
                >
                    {({ values, setFieldValue }) => (
                        <Form noValidate>
                            <div className="grid grid-cols-1 gap-x-8 gap-y-6 768:grid-cols-2">
                                {MEDICATION_FIELDS.map(({ name, label, placeholder, options }) => (
                                    <div key={name} className={FIELD_GROUP}>
                                        <label htmlFor={name} className={FIELD_LABEL}>
                                            {label}
                                        </label>

                                        {options ? (
                                            <FilterDropdown
                                                ariaLabel={label}
                                                options={options}
                                                value={values[name]}
                                                onChange={(value) => setFieldValue(name, value)}
                                            />
                                        ) : (
                                            <Field
                                                id={name}
                                                name={name}
                                                type="text"
                                                placeholder={placeholder}
                                                className={FIELD_INPUT}
                                            />
                                        )}

                                        <ErrorMessage name={name} component="p" className={FIELD_ERROR} />
                                    </div>
                                ))}
                            </div>

                            <FormActions className="mt-12" onCancel={() => navigate(medicationsPath)} />
                        </Form>
                    )}
                </Formik>
            </PanelCard>
        </>
    );
};

export default AddMedication;
