import { Navigate, useLocation, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import ActionButton from "../../../components/doctor/prescriptions/ActionButton";
import DiagnosisForm from "../../../components/doctor/prescriptions/DiagnosisForm";
import LabTestSummary from "../../../components/doctor/prescriptions/LabTestSummary";
import MedicationTable from "../../../components/doctor/prescriptions/MedicationTable";
import PanelCard from "../../../components/doctor/common/PanelCard";
import SafetyPanel from "../../../components/doctor/prescriptions/SafetyPanel";
import { PRESCRIPTIONS_PATH, getAddMedicationPath, getLabTestPath, getMedicationsPath, getOrderLabTestPath, getTrackOrderPath } from "../../../components/doctor/prescriptions/Breadcrumb";
import { useDoctorPrescriptionWorkspace } from "../../../hooks/useDoctorPrescriptionWorkspace";
import { listPatientPrescriptions, savePatientPrescription } from "../../../services/doctor/prescriptionService";

const PrescriptionDetails = () => {
  const { patientId } = useParams();
  const { state } = useLocation();
  const workspace = useDoctorPrescriptionWorkspace(patientId);
  const client = useQueryClient();
  const prescriptionHistory = useQuery({
    queryKey: ["doctor-prescription-history", patientId],
    queryFn: () => listPatientPrescriptions(patientId),
    enabled: Boolean(patientId && state?.appointmentId),
  });
  const save = useMutation({ mutationFn: (values) => savePatientPrescription(patientId, values, state?.appointmentId), onSuccess: () => {
    client.invalidateQueries({ queryKey: ["doctor-prescription-patient", patientId] });
    client.invalidateQueries({ queryKey: ["doctor-prescription-patients"] });
    client.invalidateQueries({ queryKey: ["doctor-prescription-history", patientId] });
  } });
  if (workspace.patientQuery.isLoading || prescriptionHistory.isLoading) return <p role="status">Loading patient prescription…</p>;
  if (workspace.patientQuery.isError || prescriptionHistory.isError || !workspace.patient) return <p role="alert" className="text-red-700">{workspace.patientQuery.error?.message || prescriptionHistory.error?.message || "Could not load the patient prescription."}</p>;
  const patient = workspace.patient;
  const appointmentId = state?.appointmentId == null ? null : Number(String(state.appointmentId).replace(/^APT-0*/i, ""));
  const activePrescription = appointmentId
    ? (prescriptionHistory.data || []).find((item) => Number(item.appointment_id) === appointmentId && item.status === "active")
    : patient.latestPrescription;
  const initialValues = { diagnosis: activePrescription?.diagnosis || "", treatmentPlan: activePrescription?.treatment_plan || "", clinicalNotes: activePrescription?.clinical_notes || "" };
  return <div className="grid grid-cols-1 items-start gap-4 1280:grid-cols-[693fr_371fr]">
    <div className="flex w-full flex-col gap-4">
      <DiagnosisForm key={`${patient.id}-${patient.latestPrescription?.id || "new"}`} initialValues={initialValues} saving={save.isPending} onSave={(values) => save.mutate(values)} />
      {save.isError && <p role="alert" className="text-red-700">{save.error.message}</p>}
      <PanelCard title="Medications" titleTo={getMedicationsPath(patient.id)}><MedicationTable medications={workspace.medications} variant="summary" />
        <div className="mt-6 flex flex-wrap gap-4"><ActionButton to={getAddMedicationPath(patient.id)} state={state}>+ Add Medication</ActionButton><ActionButton to={getOrderLabTestPath(patient.id)} state={state}>+ Order Lab Test</ActionButton></div>
      </PanelCard>
    </div>
    <div className="flex w-full flex-col gap-4"><SafetyPanel alerts={workspace.safety} /><LabTestSummary orders={workspace.orders} labTestPath={getLabTestPath(patient.id)} orderPath={getOrderLabTestPath(patient.id)} getTrackPath={(orderId) => getTrackOrderPath(patient.id, orderId)} /></div>
  </div>;
};
export default PrescriptionDetails;
