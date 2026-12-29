import { Navigate, useParams } from "react-router-dom";
import ActionButton from "../../../components/doctor/prescriptions/ActionButton";
import Breadcrumb, { PRESCRIPTIONS_PATH, getAddMedicationPath } from "../../../components/doctor/prescriptions/Breadcrumb";
import MedicationTable from "../../../components/doctor/prescriptions/MedicationTable";
import PanelCard from "../../../components/doctor/common/PanelCard";
import { useDoctorPrescriptionWorkspace } from "../../../hooks/useDoctorPrescriptionWorkspace";

const Medications = () => {
  const { patientId } = useParams();
  const { patient, patientQuery, medications, medicationsQuery } = useDoctorPrescriptionWorkspace(patientId);
  if (patientQuery.isLoading) return <p role="status">Loading medications…</p>;
  if (patientQuery.isError || !patient) return <Navigate to={PRESCRIPTIONS_PATH} replace />;
  return <><Breadcrumb patientId={patient.id} items={[{ label: "Medications" }]} />
    {medicationsQuery.isError && <p role="alert" className="text-red-700">{medicationsQuery.error.message}</p>}
    <PanelCard title="Medications" className="min-h-[600px]" action={<ActionButton to={getAddMedicationPath(patient.id)}>+ Add Medication</ActionButton>}><MedicationTable medications={medications} variant="full" /></PanelCard>
  </>;
};
export default Medications;
