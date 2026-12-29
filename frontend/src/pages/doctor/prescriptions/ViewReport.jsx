import { useRef, useState } from "react";
import { Navigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import ActionButton from "../../../components/doctor/prescriptions/ActionButton";
import Breadcrumb, { PRESCRIPTIONS_PATH, getLabTestPath } from "../../../components/doctor/prescriptions/Breadcrumb";
import EmptyState from "../../../components/doctor/prescriptions/EmptyState";
import PanelCard from "../../../components/doctor/common/PanelCard";
import { useDoctorPrescriptionWorkspace } from "../../../hooks/useDoctorPrescriptionWorkspace";
import { downloadLabReport, getLabOrder, mapLabOrder, uploadLabReport } from "../../../services/doctor/prescriptionService";
import pdfIcon from "../../../assets/icons/doctor/message_pdf_file.svg";

const ViewReport = () => {
  const { patientId, orderId } = useParams();
  const fileRef = useRef(null);
  const [downloadError, setDownloadError] = useState("");
  const { patient, patientQuery } = useDoctorPrescriptionWorkspace(patientId);
  const client = useQueryClient();
  const orderQuery = useQuery({ queryKey: ["doctor-lab-order", orderId], queryFn: () => getLabOrder(orderId), enabled: Boolean(orderId) });
  const upload = useMutation({ mutationFn: (file) => uploadLabReport(orderId, file), onSuccess: () => { client.invalidateQueries({ queryKey: ["doctor-lab-order", orderId] }); client.invalidateQueries({ queryKey: ["doctor-prescription-labs", patientId] }); } });
  if (patientQuery.isLoading || orderQuery.isLoading) return <p role="status">Loading report…</p>;
  if (patientQuery.isError || !patient) return <Navigate to={PRESCRIPTIONS_PATH} replace />;
  if (orderQuery.isError || !orderQuery.data) return <Navigate to={getLabTestPath(patient.id)} replace />;
  const order = mapLabOrder(orderQuery.data);
  const download = async () => { setDownloadError(""); try { await downloadLabReport(order.id); } catch (error) { setDownloadError(error.message || "Could not download report."); } };
  return <><Breadcrumb patientId={patient.id} items={[{ label: "Lab Test", to: getLabTestPath(patient.id) }, { label: "View Report" }]} />
    <PanelCard title="View Report" className="min-h-[600px]">
      <div className="relative flex min-h-[520px] flex-col items-center justify-center rounded-[10px] border border-ground-truth bg-white p-4">
        {order.reportReady ? <><div className="mb-6 flex w-full justify-end 640:absolute 640:right-6 640:top-4 640:mb-0 640:w-auto"><ActionButton onClick={download} className="h-[42px] px-5">Download PDF</ActionButton></div><img src={pdfIcon} alt="PDF report" className="h-[74px] w-[74px]" /><p className="mt-3 font-lato text-dim-grey">{order.fileName || "Lab report"}</p></> : <><EmptyState message="The report has not been delivered yet." />{["processing", "report_ready"].includes(String(order.status).toLowerCase()) ? <><input ref={fileRef} type="file" accept="application/pdf,.pdf" className="hidden" onChange={(event) => { const file = event.target.files?.[0]; if (file) upload.mutate(file); event.target.value = ""; }} /><ActionButton onClick={() => fileRef.current?.click()} disabled={upload.isPending} className="mt-4">{upload.isPending ? "Uploading…" : "Upload PDF report"}</ActionButton></> : <p className="mt-3 text-center font-lato text-sm text-dim-grey">The lab order must be processing before a report can be uploaded.</p>}</>}
      {upload.isError && <p role="alert" className="mt-4 text-red-700">{upload.error.message}</p>}
      {downloadError && <p role="alert" className="mt-4 text-red-700">{downloadError}</p>}
      </div>
    </PanelCard>
  </>;
};
export default ViewReport;
