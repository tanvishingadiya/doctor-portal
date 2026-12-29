import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { cancelDoctorAppointment, rescheduleDoctorAppointment } from "../../../services/doctor/appointmentService";
import { DOCTOR_DASHBOARD_QUERY_KEY } from "../../../services/doctor/dashboardApi";
import CalendarModal from "../../modal/CalendarModal";
import RejectAppointmentModal from "../../modal/RejectAppointmentModal";
import { addDays } from "../../../utils/doctor/dateUtils";
import { getMessagesLink } from "../../../utils/doctor/usePatientNavigation";

import malePatient from "../../../assets/images/doctor/patient_avatar.png";
import videoCallIcon from "../../../assets/icons/doctor/lobby_type_video.svg";
import videocameraIcon from "../../../assets/icons/doctor/videocamera.svg";
import filetextIcon from "../../../assets/icons/doctor/filetext.svg";
import viewprofileIcon from "../../../assets/icons/doctor/viewprofile.svg";
import chatteardroptextIcon from "../../../assets/icons/doctor/chatteardroptext.svg";
import rescheduleIcon from "../../../assets/icons/doctor/reschedule.svg";
import xcircleIcon from "../../../assets/icons/doctor/xcircle.svg";

const today = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit",
}).format(new Date());

const AppointmentCard = ({ appointment }) => {
  const queryClient = useQueryClient();
  const [actionError, setActionError] = useState("");
  const [dialog, setDialog] = useState("");
  const lobbyId = `APT-${String(appointment.appointmentId).padStart(4, "0")}`;
  const rawConsultationType = String(appointment.type || "video").toLowerCase();
  const consultationType = rawConsultationType.includes("audio")
    ? "audio"
    : rawConsultationType.includes("chat")
      ? "chat"
      : "video";
  const messageLink = getMessagesLink({
    patientId: appointment.patientId,
    name: appointment.patientName,
    avatar: malePatient,
  });
  const scheduledDate = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(new Date(appointment.scheduledAt));
  const refreshAppointments = async () => {
    setActionError("");
    setDialog("");
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: DOCTOR_DASHBOARD_QUERY_KEY }),
      queryClient.invalidateQueries({ queryKey: ["doctor-appointments"] }),
    ]);
  };
  const cancelMutation = useMutation({
    mutationFn: (payload) => cancelDoctorAppointment(appointment.appointmentId, payload),
    onSuccess: refreshAppointments,
    onError: (error) => setActionError(error.message || "Could not cancel this appointment."),
  });
  const rescheduleMutation = useMutation({
    mutationFn: (date) => {
      const old = new Date(appointment.scheduledAt);
      const [year, month, day] = date.split("-").map(Number);
      const local = new Date(year, month - 1, day, old.getHours(), old.getMinutes());
      return rescheduleDoctorAppointment(appointment.appointmentId, local.toISOString());
    },
    onSuccess: refreshAppointments,
    onError: (error) => setActionError(error.message || "Could not reschedule this appointment."),
  });

  const statusLabels = {
    pending: "Upcoming",
    needs_info: "Waiting",
    confirmed: "Upcoming",
    waiting: "Waiting",
    in_progress: "In Progress",
    completed: "Completed",
    cancelled: "Cancelled",
    rejected: "Rejected",
    no_show: "No-show",
  };
  const rawStatus = String(appointment.status || "").toLowerCase();
  const statusLabel = statusLabels[rawStatus] || appointment.status;
  const normalizedStatus = rawStatus.replace(/[\s-]+/g, "_");
  const canReschedule = ["pending", "pending_review", "needs_info", "confirmed", "upcoming"].includes(normalizedStatus);
  const typeLabels = { video: "Video call", audio: "Audio call", chat: "Chat" };
  const canJoin = ["confirmed", "upcoming", "waiting", "in_progress"].includes(normalizedStatus);

  const statusColors = {
    Upcoming: "bg-ghost-blue text-azul",
    Waiting: "bg-beeswax-xona text-orange-outburst",
    "In Progress": "bg-water text-congo-blue",
    Completed: "bg-placebo-turquoise text-liberty-green",
    Cancelled: "bg-babys-bottom text-whero-red",
    Rejected: "bg-babys-bottom text-whero-red",
    "No-show": "bg-cloud-gray text-rogue-blue",
  };

  return (
    <div className="rounded-xl border border-lilac-murmur bg-white p-3">

      {/* //------------ Patient and appointment details -------/// */}
      <div className="flex items-center gap-3">

        <img
          src={malePatient}
          alt="Patient"
          className="size-12 rounded-full object-cover"
        />

        <div className="flex-1">
          <div className="flex items-center justify-between gap-2">

            <h3 className="font-semibold text-black">
              {appointment.patientName}
            </h3>

            {statusLabel && (
              <span className={`rounded-full px-3 py-1 text-xs ${statusColors[statusLabel] || "bg-cloud-gray text-rogue-blue"}`}>
                {statusLabel}
              </span>
            )}

          </div>

          <div className="mt-1 flex items-center gap-3 text-sm">

            <span>{appointment.time}</span>

            <span className="flex items-center gap-1">
              <img src={videoCallIcon} alt="" className="h-4 w-4" />
              {typeLabels[String(appointment.type).toLowerCase()] || appointment.type}
            </span>

          </div>
        </div>

      </div>

        <hr className="my-3 border-t border-lilac-murmur" />

      {/* //------------ Appointment reason -------/// */}
      <p className="flex items-center gap-2 text-sm text-dim-grey">
        <img src={filetextIcon} alt="" className="h-5 w-5" />
        {appointment.reason}
      </p>

      {/* //------------ Appointment actions -------/// */}
      <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-center lg:justify-between 1536:flex-nowrap 1700:flex-wrap">

        <div className="grid w-full grid-cols-1 gap-2 lg:flex lg:w-auto lg:max-w-full lg:flex-wrap lg:gap-2 1536:flex-nowrap 1536:gap-1 1700:flex-wrap 1700:gap-2">

          {canJoin ? (
            <Link
              to={`/doctor/virtuallobby/${consultationType}/${lobbyId}`}
              state={{ lobbyId, appointmentId: appointment.appointmentId }}
              className="flex w-full items-center justify-center gap-2 whitespace-nowrap rounded bg-azul px-3 py-2 text-sm text-white lg:w-auto 1536:gap-1 1536:px-2 1536:text-xs 1700:gap-2 1700:px-3 1700:text-sm"
            >
              <img src={videocameraIcon} alt="" className="h-4.5 w-4.5 shrink-0" />
              Start Consultation
            </Link>
          ) : (
            <span aria-disabled="true" className="flex w-full cursor-not-allowed items-center justify-center gap-2 whitespace-nowrap rounded bg-azul px-3 py-2 text-sm text-white opacity-50 lg:w-auto 1536:gap-1 1536:px-2 1536:text-xs 1700:gap-2 1700:px-3 1700:text-sm">
              <img src={videocameraIcon} alt="" className="h-4.5 w-4.5 shrink-0" />
              Start Consultation
            </span>
          )}

          <Link
            to={appointment.patientId
              ? `/doctor/patients/${appointment.patientId}`
              : "/doctor/patients"}
            className="flex w-full items-center justify-center gap-2 whitespace-nowrap rounded bg-ghost-blue px-3 py-2 text-sm text-azul lg:w-auto 1536:gap-1 1536:px-2 1536:text-xs 1700:gap-2 1700:px-3 1700:text-sm"
          >
            <img src={viewprofileIcon} alt="" className="h-4 w-4 shrink-0 lg:h-3.5 lg:w-3.5" />
            View Profile
          </Link>

        </div>

        <div className="grid w-full grid-cols-2 items-center gap-x-1 gap-y-2 lg:ml-auto lg:flex lg:w-auto lg:max-w-full lg:flex-wrap lg:justify-end lg:gap-2 1536:flex-nowrap 1536:gap-1 1700:flex-wrap 1700:gap-2">

          <Link {...messageLink} className="flex w-full items-center justify-center gap-1.5 whitespace-nowrap text-sm text-azul lg:w-auto 1536:gap-1 1536:text-xs 1700:gap-1.5 1700:text-sm">
            <img src={chatteardroptextIcon} alt="" className="h-4 w-4 shrink-0" />
            Send Message
          </Link>

          <button type="button" disabled={!canReschedule} title={!canReschedule ? "Only pending or confirmed appointments can be rescheduled." : undefined} onClick={() => { setActionError(""); setDialog("reschedule"); }} className="flex w-full items-center justify-center gap-1.5 whitespace-nowrap text-sm text-cool-gray disabled:cursor-not-allowed disabled:opacity-50 lg:w-auto 1536:gap-1 1536:text-xs 1700:gap-1.5 1700:text-sm">
            <img src={rescheduleIcon} alt="" className="h-4 w-4 shrink-0" />
            Reschedule
          </button>

          <button type="button" onClick={() => { setActionError(""); setDialog("cancel"); }} className="col-span-2 flex items-center justify-center gap-1.5 justify-self-center whitespace-nowrap text-sm text-whero-red disabled:cursor-wait disabled:opacity-60 lg:w-auto 1536:gap-1 1536:text-xs 1700:gap-1.5 1700:text-sm">
            <img src={xcircleIcon} alt="" className="h-4 w-4 shrink-0" />
            Cancel
          </button>

        </div>

      </div>
      {actionError && <p role="alert" className="mt-2 text-sm text-whero-red">{actionError}</p>}
      {dialog === "reschedule" && <CalendarModal title="Reschedule" confirmLabel={rescheduleMutation.isPending ? "Rescheduling…" : "Reschedule"} value={scheduledDate} today={today} min={today} max={addDays(today, 365)} onConfirm={(date) => rescheduleMutation.mutate(date)} onClose={() => setDialog("")} isSubmitting={rescheduleMutation.isPending} error={rescheduleMutation.error?.message} />}
      {dialog === "cancel" && <RejectAppointmentModal mode="cancel" onConfirm={(payload) => cancelMutation.mutate(payload)} onClose={() => setDialog("")} isSubmitting={cancelMutation.isPending} error={cancelMutation.error?.message} />}

    </div>
  );
};

export default AppointmentCard;
