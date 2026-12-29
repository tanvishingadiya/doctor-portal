import { Navigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Breadcrumb, { PRESCRIPTIONS_PATH, getLabTestPath, getViewReportPath } from "../../../components/doctor/prescriptions/Breadcrumb";
import OrderDetails from "../../../components/doctor/prescriptions/OrderDetails";
import PanelCard from "../../../components/doctor/common/PanelCard";
import TrackingTimeline from "../../../components/doctor/prescriptions/TrackingTimeline";
import { useDoctorPrescriptionWorkspace } from "../../../hooks/useDoctorPrescriptionWorkspace";
import { getLabOrder, mapLabOrder, updateLabOrderStatus } from "../../../services/doctor/prescriptionService";

const TrackOrder = () => {
    const { patientId, orderId } = useParams();
    const { patient, patientQuery } = useDoctorPrescriptionWorkspace(patientId);
    const client = useQueryClient();
    const orderQuery = useQuery({ queryKey: ["doctor-lab-order", orderId], queryFn: () => getLabOrder(orderId), enabled: Boolean(orderId) });
    const advance = useMutation({ mutationFn: (status) => updateLabOrderStatus(orderId, status), onSuccess: () => { client.invalidateQueries({ queryKey: ["doctor-lab-order", orderId] }); client.invalidateQueries({ queryKey: ["doctor-prescription-labs", patientId] }); } });
    if (patientQuery.isLoading || orderQuery.isLoading) return <p role="status">Loading lab order…</p>;
    if (patientQuery.isError || !patient) return <Navigate to={PRESCRIPTIONS_PATH} replace />;
    if (orderQuery.isError || !orderQuery.data) return <Navigate to={getLabTestPath(patient.id)} replace />;
    const order = mapLabOrder(orderQuery.data);
    const nextStatus = { ordered: "sample_scheduled", sample_scheduled: "sample_collected", sample_collected: "processing", processing: "report_ready", report_ready: "delivered" }[String(order.status).toLowerCase()];

    return (
        <>
            <Breadcrumb patientId={patient.id} items={[{ label: "Lab Test", to: getLabTestPath(patient.id) }, { label: "Track Order" }]} />

            <PanelCard title="Lab Order Status" className="min-h-[600px]">
                {advance.isError && <p role="alert" className="text-red-700">{advance.error.message}</p>}
                <div className="flex flex-col gap-10 rounded-[10px] border border-ground-truth bg-white p-4 640:p-6">
                    <OrderDetails order={order} reportPath={getViewReportPath(patient.id, order.id)} />
                    <TrackingTimeline steps={order.trackingSteps} />
                    {nextStatus && <button type="button" disabled={advance.isPending} onClick={() => advance.mutate(nextStatus)} className="self-start rounded-lg bg-biloxi-blue px-5 py-3 font-poppins text-white disabled:opacity-50">{advance.isPending ? "Updating…" : `Mark ${nextStatus.replaceAll("_", " ")}`}</button>}
                </div>
            </PanelCard>
        </>
    );
};

export default TrackOrder;
