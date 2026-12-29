import { useEffect, useState } from "react";
import { Formik, useFormikContext } from "formik";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import AppointmentFilters from "../../../components/doctor/appointments/AppointmentFilters";
import AppointmentTable from "../../../components/doctor/appointments/AppointmentTable";
import PendingRequests from "../../../components/doctor/appointments/PendingRequests";
import CalendarModal from "../../../components/modal/CalendarModal";
import RejectAppointmentModal from "../../../components/modal/RejectAppointmentModal";
import { addDays, formatLabel } from "../../../utils/doctor/dateUtils";
import patientAvatar from "../../../assets/images/doctor/patient_avatar.png";
import { cancelDoctorAppointment, listDoctorAppointments, rescheduleDoctorAppointment } from "../../../services/doctor/appointmentService";
import Pagination from "../../../components/doctor/common/Pagination";

const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
const initials = { date: "today", customDate: "", status: "all", type: "all", search: "" };
const dateLimits = { min: addDays(today, -365), max: addDays(today, 365) };
const cleanStatus = (value) => String(value || "").toLowerCase().replace(/[ _]+/g, "-");
const mapAppointment = (row) => ({ ...row, status: cleanStatus(row.status), type: String(row.type || "video").toLowerCase().startsWith("audio") ? "audio" : String(row.type || "video").toLowerCase().startsWith("chat") ? "chat" : "video", patient: { ...row.patient, age: row.patient?.age ?? "—", avatar: patientAvatar } });

const AppointmentsContent = () => {
  const { values: filters } = useFormikContext();
  const client = useQueryClient();
  const [dialog, setDialog] = useState(null);
  const [page, setPage] = useState(1);
  const [requestPage, setRequestPage] = useState(1);
  const pageSize = 10;
  useEffect(() => { setPage(1); }, [filters.date, filters.customDate, filters.status, filters.type, filters.search]);
  useEffect(() => { setRequestPage(1); }, [filters.date, filters.customDate]);
  const queryFilters = {
    page,
    page_size: pageSize,
    order: "asc",
    date: filters.date || "all",
    ...(filters.date === "custom" && filters.customDate ? { scheduled_date: filters.customDate } : {}),
    ...(filters.status !== "all" ? { status: filters.status.replaceAll("-", "_") } : {}),
    ...(filters.type !== "all" ? { consultation_type: filters.type } : {}),
    ...(filters.search.trim() ? { search: filters.search.trim() } : {}),
  };
  const appointmentsQuery = useQuery({ queryKey: ["doctor-appointments", queryFilters], queryFn: () => listDoctorAppointments(queryFilters), refetchInterval: 30000 });
  const requestFilters = {
    tab: "requests",
    page: requestPage,
    page_size: pageSize,
    order: "asc",
    date: filters.date || "all",
    ...(filters.date === "custom" && filters.customDate ? { scheduled_date: filters.customDate } : {}),
  };
  const pendingQuery = useQuery({ queryKey: ["doctor-appointment-requests", requestFilters], queryFn: () => listDoctorAppointments(requestFilters), refetchInterval: 30000 });
  const total = appointmentsQuery.data?.total || 0;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  useEffect(() => { if (page > totalPages) setPage(totalPages); }, [page, totalPages]);
  const requestTotal = pendingQuery.data?.total || 0;
  const requestTotalPages = Math.max(1, Math.ceil(requestTotal / pageSize));
  useEffect(() => { if (requestPage > requestTotalPages) setRequestPage(requestTotalPages); }, [requestPage, requestTotalPages]);
  const reschedule = useMutation({ mutationFn: ({ appointment, date }) => {
    const old = new Date(appointment.scheduledAt);
    const [year, month, day] = date.split("-").map(Number);
    const local = new Date(year, month - 1, day, old.getHours(), old.getMinutes());
    return rescheduleDoctorAppointment(appointment.appointmentId, local.toISOString());
  }, onSuccess: () => {
    client.invalidateQueries({ queryKey: ["doctor-appointments"] });
    client.invalidateQueries({ queryKey: ["doctor-appointment-requests"] });
    client.invalidateQueries({ queryKey: ["doctor", "dashboard"] });
    setDialog(null);
  } });
  const cancel = useMutation({ mutationFn: ({ appointment, ...payload }) => cancelDoctorAppointment(appointment.appointmentId, payload), onSuccess: () => {
    client.invalidateQueries({ queryKey: ["doctor-appointments"] });
    client.invalidateQueries({ queryKey: ["doctor-appointment-requests"] });
    client.invalidateQueries({ queryKey: ["doctor", "dashboard"] });
    setDialog(null);
  } });
  const appointments = (appointmentsQuery.data?.items || []).map(mapAppointment);
  const pending = (pendingQuery.data?.items || []).map(mapAppointment).map((item) => ({ id: item.id, patientName: item.patient.name, slot: `${item.scheduledDate} • ${item.time}` }));
  const emptyMessage = filters.date === "custom" && filters.customDate ? `No appointments found on ${formatLabel(filters.customDate)}.` : "No appointments match your filters.";
  return <div className="flex w-full max-w-full flex-col gap-4 rounded-2xl bg-himalayan-white p-2.5 640:gap-6 640:p-4 1536:gap-[30px] 1536:p-[13px]">
    {appointmentsQuery.isLoading && <p role="status">Loading appointments…</p>}
    <AppointmentFilters today={today} dateLimits={dateLimits} />
    {appointmentsQuery.isError && <p role="alert" className="text-red-700">{appointmentsQuery.error.message}</p>}
    <AppointmentTable appointments={appointments} emptyMessage={emptyMessage} onReschedule={(appointment) => setDialog({ type: "reschedule", appointment })} onCancel={(appointment) => setDialog({ type: "cancel", appointment })} />
    <Pagination page={page} pageSize={pageSize} total={total} totalPages={totalPages} onPageChange={setPage} />
    <PendingRequests requests={pending} totalRequests={requestTotal} />
    <Pagination page={requestPage} pageSize={pageSize} total={requestTotal} totalPages={requestTotalPages} onPageChange={setRequestPage} />
    {pendingQuery.isError && <p role="alert" className="text-red-700">{pendingQuery.error.message}</p>}
    {dialog?.type === "reschedule" && <CalendarModal title="Reschedule" confirmLabel={reschedule.isPending ? "Rescheduling…" : "Reschedule"} value={dialog.appointment.scheduledDate} today={today} min={today} max={dateLimits.max} onConfirm={(date) => reschedule.mutate({ appointment: dialog.appointment, date })} onClose={() => setDialog(null)} />}
    {dialog?.type === "cancel" && <RejectAppointmentModal mode="cancel" isSubmitting={cancel.isPending} error={cancel.error?.message} onConfirm={(payload) => cancel.mutate({ appointment: dialog.appointment, ...payload })} onClose={() => { cancel.reset(); setDialog(null); }} />}
    {(reschedule.isError || cancel.isError) && <p role="alert" className="text-red-700">{(reschedule.error || cancel.error).message}</p>}
  </div>;
};

const Appointments = () => <Formik initialValues={initials} onSubmit={() => {}}><AppointmentsContent /></Formik>;
export default Appointments;
