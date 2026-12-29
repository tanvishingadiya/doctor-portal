import { ErrorMessage, Field, Form, Formik } from "formik";
import { Navigate, useLocation, useNavigate, useParams } from "react-router-dom";
import Breadcrumb, { PRESCRIPTIONS_PATH, getLabTestPath, getWorkspacePath } from "../../../components/doctor/prescriptions/Breadcrumb";
import FormActions from "../../../components/doctor/prescriptions/FormActions";
import PanelCard from "../../../components/doctor/prescriptions/PanelCard";
import { FIELD_ERROR, FIELD_GROUP, FIELD_INPUT, FIELD_LABEL } from "../../../components/doctor/common/fieldStyles";
import { labOrderInitialValues } from "../../../formik/initialValues/prescription.initialvalues";
import { labOrderSchema } from "../../../formik/validationSchema/prescription.validation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useDoctorPrescriptionWorkspace } from "../../../hooks/useDoctorPrescriptionWorkspace";
import { createPatientLabOrder } from "../../../services/doctor/prescriptionService";

const LAB_PRIORITIES = ["Routine", "Urgent"];

// The text fields of the form, in order.
const LAB_ORDER_FIELDS = [
    { name: "test", label: "Select Test", placeholder: "Search Diagnostic test" },
    {
        name: "labPartner",
        label: "Select Lab Partner",
        placeholder: "Enter Lab Partner. eg. Apollo Diagnostics",
    },
    { name: "instructions", label: "Instructions (Optional)", placeholder: "Enter Instructions" },
];

const OrderLabTest = () => {
    const navigate = useNavigate();
    const { state } = useLocation();
    const { patientId } = useParams();
    const { patient, patientQuery } = useDoctorPrescriptionWorkspace(patientId);
    const client = useQueryClient();
    const create = useMutation({ mutationFn: (values) => createPatientLabOrder(patientId, values, state?.appointmentId), onSuccess: () => { client.invalidateQueries({ queryKey: ["doctor-prescription-labs", patientId] }); navigate(getLabTestPath(patientId)); } });
    if (patientQuery.isLoading) return <p role="status">Loading patient…</p>;
    if (patientQuery.isError || !patient) return <Navigate to={PRESCRIPTIONS_PATH} replace />;

    const handleSubmit = (values) => create.mutate(values);

    return (
        <>
            <Breadcrumb items={[{ label: "Prescriptions", to: getWorkspacePath(patient.id) }, { label: "Order Lab Test" }]} />

            <PanelCard title="Order Lab Test">
                {create.isError && <p role="alert" className="mb-4 text-red-700">{create.error.message}</p>}
                <Formik
                    enableReinitialize
                    initialValues={labOrderInitialValues}
                    validationSchema={labOrderSchema}
                    onSubmit={handleSubmit}
                >
                    <Form noValidate>
                        <div className="grid grid-cols-1 gap-x-8 gap-y-6 768:grid-cols-2">
                            {LAB_ORDER_FIELDS.map(({ name, label, placeholder }) => (
                                <div key={name} className={FIELD_GROUP}>
                                    <label htmlFor={name} className={FIELD_LABEL}>
                                        {label}
                                    </label>
                                    <Field
                                        id={name}
                                        name={name}
                                        type="text"
                                        placeholder={placeholder}
                                        className={FIELD_INPUT}
                                    />
                                    <ErrorMessage name={name} component="p" className={FIELD_ERROR} />
                                </div>
                            ))}

                            <fieldset className="m-0 flex w-full flex-col gap-3 border-0 p-0">
                                <legend className={`mb-2 p-0 ${FIELD_LABEL}`}>Priority</legend>
                                <div className="flex flex-wrap items-center gap-6">
                                    {LAB_PRIORITIES.map((priority) => (
                                        <label
                                            key={priority}
                                            htmlFor={`priority-${priority}`}
                                            className="flex cursor-pointer items-center gap-2 font-poppins text-sm text-dim-grey"
                                        >
                                            <Field
                                                id={`priority-${priority}`}
                                                name="priority"
                                                type="radio"
                                                value={priority}
                                                className="h-5 w-5 cursor-pointer accent-biloxi-blue"
                                            />
                                            {priority}
                                        </label>
                                    ))}
                                </div>
                                <ErrorMessage name="priority" component="p" className={FIELD_ERROR} />
                            </fieldset>
                        </div>

                        <FormActions onCancel={() => navigate(getWorkspacePath(patient.id))} />
                    </Form>
                </Formik>
            </PanelCard>
        </>
    );
};

export default OrderLabTest;
