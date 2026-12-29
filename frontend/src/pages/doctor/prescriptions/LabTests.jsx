import { Navigate, useParams } from "react-router-dom";
import ActionButton from "../../../components/doctor/prescriptions/ActionButton";
import Breadcrumb, { PRESCRIPTIONS_PATH, getOrderLabTestPath, getTrackOrderPath, getViewReportPath } from "../../../components/doctor/prescriptions/Breadcrumb";
import EmptyState from "../../../components/doctor/prescriptions/EmptyState";
import LabOrderCard from "../../../components/doctor/prescriptions/LabOrderCard";
import PanelCard from "../../../components/doctor/common/PanelCard";
import { useDoctorPrescriptionWorkspace } from "../../../hooks/useDoctorPrescriptionWorkspace";

const LabTests = () => {
  const { patientId } = useParams();
  const { patient, patientQuery, orders, labsQuery } = useDoctorPrescriptionWorkspace(patientId);
  if (patientQuery.isLoading) return <p role="status">Loading lab orders…</p>;
  if (patientQuery.isError || !patient) return <Navigate to={PRESCRIPTIONS_PATH} replace />;
  return <><Breadcrumb patientId={patient.id} items={[{ label: "Lab Test" }]} />
    {labsQuery.isError && <p role="alert" className="text-red-700">{labsQuery.error.message}</p>}
    <PanelCard title="Lab Test" className="min-h-[600px]" action={<ActionButton to={getOrderLabTestPath(patient.id)}>+ Order Lab Test</ActionButton>}>
      {orders.length === 0 ? <EmptyState message="No Lab Tests Ordered yet." className="py-24" /> : <div className="flex flex-col gap-4">{orders.map((order) => <LabOrderCard key={order.id} order={order} trackPath={getTrackOrderPath(patient.id, order.id)} reportPath={getViewReportPath(patient.id, order.id)} />)}</div>}
    </PanelCard>
  </>;
};
export default LabTests;
