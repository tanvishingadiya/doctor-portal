import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import BackLink from "../../../components/doctor/common/BackLink";
import MissingPage from "../../../components/doctor/common/MissingPage";
import PanelCard, { PANEL_HEADING_PADDED } from "../../../components/doctor/common/PanelCard";
import LicenseNotice from "../../../components/doctor/appointments/LicenseNotice";
import RequestDetailsCard from "../../../components/doctor/appointments/RequestDetailsCard";
import PatientInfoCard from "../../../components/doctor/appointments/PatientInfoCard";
import RequestActions from "../../../components/doctor/appointments/RequestActions";
import AppointmentRequestModal from "../../../components/modal/AppointmentRequestModal";
import RejectAppointmentModal from "../../../components/modal/RejectAppointmentModal";
import RequestInfoModal from "../../../components/modal/RequestInfoModal";
import { acceptDoctorAppointment, getDoctorAppointment, rejectDoctorAppointment, requestAppointmentInfo } from "../../../services/doctor/appointmentService";
import { getProfileLink } from "../../../utils/doctor/usePatientNavigation";
import patientAvatar from "../../../assets/images/doctor/patient_avatar.png";
const APPOINTMENTS_PATH = "/doctor/appointments";
const AppointmentRequest = () => {
  const { appointmentId } = useParams();
  const navigate = useNavigate();
  const client = useQueryClient();
  const [dialog, setDialog] = useState("");
  const query = useQuery({ queryKey: ["doctor-appointment", appointmentId], queryFn: () => getDoctorAppointment(appointmentId) });
  const mutation = useMutation({ mutationFn: async ({ action, payload }) => action === "accept" ? acceptDoctorAppointment(appointmentId) : action === "reject" ? rejectDoctorAppointment(appointmentId, payload) : requestAppointmentInfo(appointmentId, payload.message), onSuccess: () => {
    client.invalidateQueries({ queryKey: ["doctor-appointments"] });
    client.invalidateQueries({ queryKey: ["doctor-appointment-requests"] });
    client.invalidateQueries({ queryKey: ["doctor", "dashboard"] });
    navigate(APPOINTMENTS_PATH);
  } });
  const appointment = query.data;
  if (query.isLoading) return <p role="status">Loading appointment request…</p>;
  if (query.isError || !appointment) return <MissingPage backTo={APPOINTMENTS_PATH}>{query.error?.message || "We couldn't find this appointment request."}</MissingPage>;
  const normalizedStatus = String(appointment.status).toLowerCase().replace(/[ -]+/g, "_");
  return <div className="flex flex-col gap-2 640:gap-3">
    <BackLink to={APPOINTMENTS_PATH} />
    {mutation.isError && <p role="alert" className="text-red-700">{mutation.error.message}</p>}
    <div className="grid grid-cols-1 gap-4 1280:grid-cols-2"><div className="flex flex-col gap-4 640:gap-6"><LicenseNotice /><RequestDetailsCard appointment={appointment} /></div>
      <PanelCard title="Patient Information" headingId="patient-info-heading" headingClassName={PANEL_HEADING_PADDED} variant="compact">
        <PatientInfoCard patient={{ ...appointment.patient, avatar: patientAvatar, age: appointment.patient?.age ?? "—" }} profile={{ conditions: [], allergies: [], medications: [], risks: [] }} />
        <div className="mt-auto"><RequestActions canDecide={["pending", "pending_review"].includes(normalizedStatus)} profileLink={getProfileLink(appointment.patient)} onRequestInfo={() => setDialog("info")} onAccept={() => setDialog("accept")} onReject={() => setDialog("reject")} /></div>
      </PanelCard>
    </div>
    {dialog === "accept" && <AppointmentRequestModal dialog="accept" onAccept={() => mutation.mutate({ action: "accept" })} onClose={() => setDialog("")} isSubmitting={mutation.isPending} error={mutation.error?.message} />}
    {dialog === "reject" && <RejectAppointmentModal onConfirm={(payload) => mutation.mutate({ action: "reject", payload })} onClose={() => setDialog("")} />}
    {dialog === "info" && <RequestInfoModal onSend={(payload) => mutation.mutate({ action: "info", payload })} onClose={() => setDialog("")} />}
  </div>;
};
export default AppointmentRequest;
